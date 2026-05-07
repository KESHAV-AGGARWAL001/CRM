-- Migration: 00009_functions_and_triggers
-- Description: Create trigger functions, triggers, and utility functions

-- ============================================================================
-- 1. update_updated_at() — generic trigger to maintain updated_at column
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_agents_updated_at
    BEFORE UPDATE ON agents
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_leads_updated_at
    BEFORE UPDATE ON leads
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- 2. handle_new_user() — auto-create a profile when a user signs up
-- ============================================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
        NEW.email,
        COALESCE(NEW.raw_user_meta_data ->> 'role', 'agent')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- ============================================================================
-- 3. track_lead_stage_change() — record stage transitions in history
-- ============================================================================

CREATE OR REPLACE FUNCTION track_lead_stage_change()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF OLD.stage IS DISTINCT FROM NEW.stage THEN
        INSERT INTO public.lead_stage_history (lead_id, from_stage, to_stage, changed_by)
        VALUES (NEW.id, OLD.stage, NEW.stage, auth.uid());
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_lead_stage_change
    AFTER UPDATE ON leads
    FOR EACH ROW
    EXECUTE FUNCTION track_lead_stage_change();

-- ============================================================================
-- 4. track_lead_creation() — record the initial stage when a lead is created
-- ============================================================================

CREATE OR REPLACE FUNCTION track_lead_creation()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.lead_stage_history (lead_id, from_stage, to_stage, changed_by)
    VALUES (NEW.id, NULL, NEW.stage, auth.uid());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_lead_creation
    AFTER INSERT ON leads
    FOR EACH ROW
    EXECUTE FUNCTION track_lead_creation();

-- ============================================================================
-- 5. assign_lead_round_robin() — automatically assign a lead to the next
--    available agent using round-robin (oldest last_assigned_at first)
-- ============================================================================

CREATE OR REPLACE FUNCTION assign_lead_round_robin(p_lead_id uuid)
RETURNS uuid
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_agent_id uuid;
BEGIN
    -- Select the best available agent:
    --   - is_available = true
    --   - current_lead_count < max_active_leads
    --   - ordered by last_assigned_at ASC NULLS FIRST (round-robin)
    --   - FOR UPDATE SKIP LOCKED to avoid contention
    SELECT id INTO v_agent_id
    FROM agents
    WHERE is_available = true
      AND current_lead_count < max_active_leads
    ORDER BY last_assigned_at ASC NULLS FIRST
    LIMIT 1
    FOR UPDATE SKIP LOCKED;

    -- If no agent is available, return NULL
    IF v_agent_id IS NULL THEN
        RETURN NULL;
    END IF;

    -- Assign the lead to the selected agent
    UPDATE leads
    SET assigned_agent_id = v_agent_id
    WHERE id = p_lead_id;

    -- Create an assignment record
    INSERT INTO lead_assignments (lead_id, agent_id, assignment_type, is_current)
    VALUES (p_lead_id, v_agent_id, 'auto', true);

    -- Update agent stats
    UPDATE agents
    SET current_lead_count = current_lead_count + 1,
        last_assigned_at   = now()
    WHERE id = v_agent_id;

    RETURN v_agent_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 6. reassign_lead() — reassign a lead from one agent to another
-- ============================================================================

CREATE OR REPLACE FUNCTION reassign_lead(
    p_lead_id       uuid,
    p_new_agent_id  uuid,
    p_assigned_by   uuid
)
RETURNS void
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_old_agent_id uuid;
BEGIN
    -- Get the current agent for this lead
    SELECT agent_id INTO v_old_agent_id
    FROM lead_assignments
    WHERE lead_id = p_lead_id
      AND is_current = true
    LIMIT 1;

    -- Mark old assignment as no longer current
    IF v_old_agent_id IS NOT NULL THEN
        UPDATE lead_assignments
        SET is_current    = false,
            unassigned_at = now()
        WHERE lead_id = p_lead_id
          AND is_current = true;

        -- Decrement old agent's lead count
        UPDATE agents
        SET current_lead_count = GREATEST(current_lead_count - 1, 0)
        WHERE id = v_old_agent_id;
    END IF;

    -- Assign lead to the new agent
    UPDATE leads
    SET assigned_agent_id = p_new_agent_id
    WHERE id = p_lead_id;

    -- Create new assignment record
    INSERT INTO lead_assignments (lead_id, agent_id, assigned_by, assignment_type, is_current)
    VALUES (p_lead_id, p_new_agent_id, p_assigned_by, 'manual', true);

    -- Increment new agent's lead count and update last_assigned_at
    UPDATE agents
    SET current_lead_count = current_lead_count + 1,
        last_assigned_at   = now()
    WHERE id = p_new_agent_id;
END;
$$ LANGUAGE plpgsql;
