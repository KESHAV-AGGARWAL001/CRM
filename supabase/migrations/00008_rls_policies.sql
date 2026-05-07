-- Migration: 00008_rls_policies
-- Description: Enable Row Level Security and create access policies for all tables

-- ============================================================================
-- Enable RLS on all tables
-- ============================================================================
ALTER TABLE profiles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE agents             ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads              ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_assignments   ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_stage_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE follow_up_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_log   ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PROFILES policies
-- ============================================================================

-- Everyone authenticated can view profiles
CREATE POLICY profiles_select ON profiles
    FOR SELECT TO authenticated
    USING (true);

-- Users can update their own profile
CREATE POLICY profiles_update_own ON profiles
    FOR UPDATE TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- Only admins can insert profiles (aside from the trigger-based creation)
CREATE POLICY profiles_insert_admin ON profiles
    FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ============================================================================
-- AGENTS policies
-- ============================================================================

-- Everyone authenticated can view agents
CREATE POLICY agents_select ON agents
    FOR SELECT TO authenticated
    USING (true);

-- Only admins can insert agents
CREATE POLICY agents_insert_admin ON agents
    FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Only admins can update agents
CREATE POLICY agents_update_admin ON agents
    FOR UPDATE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Only admins can delete agents
CREATE POLICY agents_delete_admin ON agents
    FOR DELETE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ============================================================================
-- LEADS policies
-- ============================================================================

-- Admins can see all leads
CREATE POLICY leads_select_admin ON leads
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Agents can see only their assigned leads
CREATE POLICY leads_select_agent ON leads
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM agents
            WHERE agents.id = leads.assigned_agent_id
              AND agents.profile_id = auth.uid()
        )
    );

-- Admins can insert leads
CREATE POLICY leads_insert_admin ON leads
    FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Agents can insert leads
CREATE POLICY leads_insert_agent ON leads
    FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM agents
            WHERE agents.profile_id = auth.uid()
        )
    );

-- Admins can update any lead
CREATE POLICY leads_update_admin ON leads
    FOR UPDATE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Agents can update their assigned leads
CREATE POLICY leads_update_agent ON leads
    FOR UPDATE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM agents
            WHERE agents.id = leads.assigned_agent_id
              AND agents.profile_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM agents
            WHERE agents.id = leads.assigned_agent_id
              AND agents.profile_id = auth.uid()
        )
    );

-- Only admins can delete leads
CREATE POLICY leads_delete_admin ON leads
    FOR DELETE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ============================================================================
-- LEAD_ASSIGNMENTS policies
-- ============================================================================

-- Admins can see all assignments
CREATE POLICY lead_assignments_select_admin ON lead_assignments
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Agents can see their own assignments
CREATE POLICY lead_assignments_select_agent ON lead_assignments
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM agents
            WHERE agents.id = lead_assignments.agent_id
              AND agents.profile_id = auth.uid()
        )
    );

-- Only admins can write assignments
CREATE POLICY lead_assignments_insert_admin ON lead_assignments
    FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY lead_assignments_update_admin ON lead_assignments
    FOR UPDATE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY lead_assignments_delete_admin ON lead_assignments
    FOR DELETE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ============================================================================
-- LEAD_STAGE_HISTORY policies
-- ============================================================================

-- Admins can see all stage history
CREATE POLICY lead_stage_history_select_admin ON lead_stage_history
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Agents can see stage history for their leads
CREATE POLICY lead_stage_history_select_agent ON lead_stage_history
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM leads
            JOIN agents ON agents.id = leads.assigned_agent_id
            WHERE leads.id = lead_stage_history.lead_id
              AND agents.profile_id = auth.uid()
        )
    );

-- Any authenticated user can insert stage history
CREATE POLICY lead_stage_history_insert ON lead_stage_history
    FOR INSERT TO authenticated
    WITH CHECK (true);

-- ============================================================================
-- FOLLOW_UP_REMINDERS policies
-- ============================================================================

-- Admins can see all reminders
CREATE POLICY follow_up_reminders_select_admin ON follow_up_reminders
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Agents can see their own reminders
CREATE POLICY follow_up_reminders_select_agent ON follow_up_reminders
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM agents
            WHERE agents.id = follow_up_reminders.agent_id
              AND agents.profile_id = auth.uid()
        )
    );

-- Any authenticated user can insert reminders
CREATE POLICY follow_up_reminders_insert ON follow_up_reminders
    FOR INSERT TO authenticated
    WITH CHECK (true);

-- Any authenticated user can update reminders
CREATE POLICY follow_up_reminders_update ON follow_up_reminders
    FOR UPDATE TO authenticated
    USING (true)
    WITH CHECK (true);

-- Any authenticated user can delete reminders
CREATE POLICY follow_up_reminders_delete ON follow_up_reminders
    FOR DELETE TO authenticated
    USING (true);

-- ============================================================================
-- NOTIFICATION_LOG policies
-- ============================================================================

-- Users can see their own notifications
CREATE POLICY notification_log_select_own ON notification_log
    FOR SELECT TO authenticated
    USING (recipient_id = auth.uid());

-- Admins can see all notifications
CREATE POLICY notification_log_select_admin ON notification_log
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );
