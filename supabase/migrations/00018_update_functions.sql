-- ============================================================================
-- Migration 00018: Update Database Functions for Multi-Tenant Support
-- ============================================================================
-- Updates all existing functions from migration 00009 to be organization-aware.
-- Each function now propagates organization_id and validates cross-org access.
-- ============================================================================

-- ============================================================================
-- 1. handle_new_user() -- Extract org context and auto-accept invitations
-- ============================================================================
-- Updated to:
--   - Read organization_id from user metadata
--   - Check for pending invitations by email and auto-accept
--   - Create organization_members record when invitation is found
-- ============================================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org_id uuid;
    v_invite organization_invitations%ROWTYPE;
BEGIN
    -- Extract organization_id from user metadata if provided
    v_org_id := (NEW.raw_user_meta_data ->> 'organization_id')::uuid;

    -- Create profile
    INSERT INTO public.profiles (id, full_name, email, role, organization_id)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
        NEW.email,
        COALESCE(NEW.raw_user_meta_data ->> 'role', 'agent'),
        v_org_id
    );

    -- Check for pending invitations by email
    SELECT * INTO v_invite
    FROM organization_invitations
    WHERE email = NEW.email
      AND accepted_at IS NULL
      AND expires_at > now()
    ORDER BY created_at DESC
    LIMIT 1;

    -- If invitation found, auto-accept it
    IF v_invite.id IS NOT NULL THEN
        -- Update invitation
        UPDATE organization_invitations
        SET accepted_at = now()
        WHERE id = v_invite.id;

        -- Create membership
        INSERT INTO organization_members (organization_id, profile_id, role, invited_by)
        VALUES (v_invite.organization_id, NEW.id, v_invite.role, v_invite.invited_by);

        -- Update profile org if not set
        IF v_org_id IS NULL THEN
            UPDATE profiles SET organization_id = v_invite.organization_id WHERE id = NEW.id;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- 2. track_lead_stage_change() -- Propagate organization_id to history
-- ============================================================================
-- Updated to pass NEW.organization_id into the lead_stage_history insert.
-- ============================================================================

CREATE OR REPLACE FUNCTION track_lead_stage_change()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF OLD.stage IS DISTINCT FROM NEW.stage THEN
        INSERT INTO public.lead_stage_history (lead_id, from_stage, to_stage, changed_by, organization_id)
        VALUES (NEW.id, OLD.stage, NEW.stage, auth.uid(), NEW.organization_id);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- 3. track_lead_creation() -- Propagate organization_id to initial history
-- ============================================================================
-- Updated to pass NEW.organization_id into the lead_stage_history insert.
-- ============================================================================

CREATE OR REPLACE FUNCTION track_lead_creation()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.lead_stage_history (lead_id, from_stage, to_stage, changed_by, organization_id)
    VALUES (NEW.id, NULL, NEW.stage, auth.uid(), NEW.organization_id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- 4. assign_lead_round_robin(p_lead_id) -- Scope agent selection to org
-- ============================================================================
-- Updated to:
--   - Look up the lead's organization_id
--   - Only consider agents within the same organization
--   - Pass organization_id into the lead_assignments insert
-- ============================================================================

CREATE OR REPLACE FUNCTION assign_lead_round_robin(p_lead_id uuid)
RETURNS uuid
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_agent_id uuid;
    v_org_id uuid;
BEGIN
    -- Get the lead's organization
    SELECT organization_id INTO v_org_id
    FROM leads WHERE id = p_lead_id;

    -- Select the best available agent WITHIN THE SAME ORG
    SELECT id INTO v_agent_id
    FROM agents
    WHERE is_available = true
      AND current_lead_count < max_active_leads
      AND organization_id = v_org_id
    ORDER BY last_assigned_at ASC NULLS FIRST
    LIMIT 1
    FOR UPDATE SKIP LOCKED;

    IF v_agent_id IS NULL THEN
        RETURN NULL;
    END IF;

    UPDATE leads
    SET assigned_agent_id = v_agent_id
    WHERE id = p_lead_id;

    INSERT INTO lead_assignments (lead_id, agent_id, assignment_type, is_current, organization_id)
    VALUES (p_lead_id, v_agent_id, 'auto', true, v_org_id);

    UPDATE agents
    SET current_lead_count = current_lead_count + 1,
        last_assigned_at = now()
    WHERE id = v_agent_id;

    RETURN v_agent_id;
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- 5. reassign_lead() -- Validate agent belongs to same org
-- ============================================================================
-- Updated to:
--   - Look up the lead's organization_id
--   - Validate the new agent belongs to the same organization
--   - Pass organization_id into the lead_assignments insert
-- ============================================================================

CREATE OR REPLACE FUNCTION reassign_lead(
    p_lead_id uuid,
    p_new_agent_id uuid,
    p_assigned_by uuid
)
RETURNS void
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_old_agent_id uuid;
    v_org_id uuid;
BEGIN
    -- Get lead's org
    SELECT organization_id INTO v_org_id
    FROM leads WHERE id = p_lead_id;

    -- Validate new agent belongs to same org
    IF NOT EXISTS (SELECT 1 FROM agents WHERE id = p_new_agent_id AND organization_id = v_org_id) THEN
        RAISE EXCEPTION 'Agent does not belong to the same organization';
    END IF;

    SELECT agent_id INTO v_old_agent_id
    FROM lead_assignments
    WHERE lead_id = p_lead_id AND is_current = true
    LIMIT 1;

    IF v_old_agent_id IS NOT NULL THEN
        UPDATE lead_assignments
        SET is_current = false, unassigned_at = now()
        WHERE lead_id = p_lead_id AND is_current = true;

        UPDATE agents
        SET current_lead_count = GREATEST(current_lead_count - 1, 0)
        WHERE id = v_old_agent_id;
    END IF;

    UPDATE leads
    SET assigned_agent_id = p_new_agent_id
    WHERE id = p_lead_id;

    INSERT INTO lead_assignments (lead_id, agent_id, assigned_by, assignment_type, is_current, organization_id)
    VALUES (p_lead_id, p_new_agent_id, p_assigned_by, 'manual', true, v_org_id);

    UPDATE agents
    SET current_lead_count = current_lead_count + 1,
        last_assigned_at = now()
    WHERE id = p_new_agent_id;
END;
$$ LANGUAGE plpgsql;
