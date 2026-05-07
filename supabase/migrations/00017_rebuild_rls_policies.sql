-- ============================================================================
-- Migration 00017: Rebuild RLS Policies for Multi-Tenant Support
-- ============================================================================
-- Drops all existing RLS policies from migrations 00008, 00011, 00012, 00013,
-- 00014 and recreates them with organization-scoped access using
-- get_user_org_id(), get_user_org_role(), and is_super_admin() helpers.
-- ============================================================================

-- ============================================================================
-- STEP 1: Create org helper functions
-- ============================================================================

-- Returns the organization_id for the current authenticated user
CREATE OR REPLACE FUNCTION get_user_org_id()
RETURNS uuid
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT om.organization_id
  FROM organization_members om
  WHERE om.profile_id = auth.uid()
    AND om.is_active = true
  LIMIT 1;
$$ LANGUAGE sql;

-- Returns the org role (owner, admin, agent, etc.) for the current user
CREATE OR REPLACE FUNCTION get_user_org_role()
RETURNS text
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT om.role
  FROM organization_members om
  WHERE om.profile_id = auth.uid()
    AND om.is_active = true
  LIMIT 1;
$$ LANGUAGE sql;

-- Returns true if the current user has the super_admin role on their profile
CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS boolean
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'super_admin'
  );
$$ LANGUAGE sql;


-- ============================================================================
-- STEP 2: Drop ALL existing RLS policies
-- ============================================================================

-- --------------------------------------------------------------------------
-- From 00008 (main RLS)
-- --------------------------------------------------------------------------

-- profiles
DROP POLICY IF EXISTS profiles_select ON profiles;
DROP POLICY IF EXISTS profiles_insert_admin ON profiles;
DROP POLICY IF EXISTS profiles_update_own ON profiles;

-- agents
DROP POLICY IF EXISTS agents_select ON agents;
DROP POLICY IF EXISTS agents_insert_admin ON agents;
DROP POLICY IF EXISTS agents_update_admin ON agents;
DROP POLICY IF EXISTS agents_delete_admin ON agents;

-- leads
DROP POLICY IF EXISTS leads_select_admin ON leads;
DROP POLICY IF EXISTS leads_select_agent ON leads;
DROP POLICY IF EXISTS leads_insert ON leads;
DROP POLICY IF EXISTS leads_update_admin ON leads;
DROP POLICY IF EXISTS leads_update_agent ON leads;
DROP POLICY IF EXISTS leads_delete_admin ON leads;

-- lead_assignments
DROP POLICY IF EXISTS la_select_admin ON lead_assignments;
DROP POLICY IF EXISTS la_select_agent ON lead_assignments;
DROP POLICY IF EXISTS la_insert_admin ON lead_assignments;
DROP POLICY IF EXISTS la_update_admin ON lead_assignments;
DROP POLICY IF EXISTS la_delete_admin ON lead_assignments;

-- lead_stage_history
DROP POLICY IF EXISTS lsh_select_admin ON lead_stage_history;
DROP POLICY IF EXISTS lsh_select_agent ON lead_stage_history;
DROP POLICY IF EXISTS lsh_insert ON lead_stage_history;

-- follow_up_reminders
DROP POLICY IF EXISTS fr_select ON follow_up_reminders;
DROP POLICY IF EXISTS fr_insert ON follow_up_reminders;
DROP POLICY IF EXISTS fr_update ON follow_up_reminders;
DROP POLICY IF EXISTS fr_delete ON follow_up_reminders;

-- notification_log
DROP POLICY IF EXISTS nl_select_own ON notification_log;
DROP POLICY IF EXISTS nl_select_admin ON notification_log;

-- --------------------------------------------------------------------------
-- From 00011 (properties)
-- --------------------------------------------------------------------------

DROP POLICY IF EXISTS properties_select_admin ON properties;
DROP POLICY IF EXISTS properties_select_agent ON properties;
DROP POLICY IF EXISTS properties_insert_admin ON properties;
DROP POLICY IF EXISTS properties_insert_agent ON properties;
DROP POLICY IF EXISTS properties_update_admin ON properties;
DROP POLICY IF EXISTS properties_update_agent ON properties;
DROP POLICY IF EXISTS properties_delete_admin ON properties;

-- --------------------------------------------------------------------------
-- From 00012 (documents)
-- --------------------------------------------------------------------------

DROP POLICY IF EXISTS documents_select_admin ON documents;
DROP POLICY IF EXISTS documents_select_agent ON documents;
DROP POLICY IF EXISTS documents_insert ON documents;
DROP POLICY IF EXISTS documents_delete_admin ON documents;
DROP POLICY IF EXISTS documents_delete_own ON documents;

-- --------------------------------------------------------------------------
-- From 00013 (commissions)
-- --------------------------------------------------------------------------

DROP POLICY IF EXISTS commissions_select_admin ON commissions;
DROP POLICY IF EXISTS commissions_select_agent ON commissions;
DROP POLICY IF EXISTS commissions_insert_admin ON commissions;
DROP POLICY IF EXISTS commissions_update_admin ON commissions;
DROP POLICY IF EXISTS commissions_delete_admin ON commissions;

-- --------------------------------------------------------------------------
-- From 00014 (messages + templates)
-- --------------------------------------------------------------------------

DROP POLICY IF EXISTS messages_select_admin ON messages;
DROP POLICY IF EXISTS messages_select_agent ON messages;
DROP POLICY IF EXISTS messages_insert ON messages;

DROP POLICY IF EXISTS templates_select_admin ON message_templates;
DROP POLICY IF EXISTS templates_select_agent ON message_templates;
DROP POLICY IF EXISTS templates_insert_admin ON message_templates;


-- ============================================================================
-- STEP 3: Recreate ALL RLS policies with organization scoping
-- ============================================================================

-- --------------------------------------------------------------------------
-- profiles
-- --------------------------------------------------------------------------

CREATE POLICY profiles_select ON profiles
  FOR SELECT TO authenticated
  USING (organization_id = get_user_org_id() OR is_super_admin());

CREATE POLICY profiles_update_own ON profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY profiles_insert_admin ON profiles
  FOR INSERT TO authenticated
  WITH CHECK (
    get_user_org_role() IN ('owner', 'admin') OR is_super_admin()
  );

-- --------------------------------------------------------------------------
-- agents
-- --------------------------------------------------------------------------

CREATE POLICY agents_select ON agents
  FOR SELECT TO authenticated
  USING (organization_id = get_user_org_id() OR is_super_admin());

CREATE POLICY agents_insert_admin ON agents
  FOR INSERT TO authenticated
  WITH CHECK (
    (organization_id = get_user_org_id() AND get_user_org_role() IN ('owner', 'admin'))
    OR is_super_admin()
  );

CREATE POLICY agents_update_admin ON agents
  FOR UPDATE TO authenticated
  USING (
    (organization_id = get_user_org_id() AND get_user_org_role() IN ('owner', 'admin'))
    OR is_super_admin()
  )
  WITH CHECK (
    (organization_id = get_user_org_id() AND get_user_org_role() IN ('owner', 'admin'))
    OR is_super_admin()
  );

CREATE POLICY agents_delete_admin ON agents
  FOR DELETE TO authenticated
  USING (
    (organization_id = get_user_org_id() AND get_user_org_role() IN ('owner', 'admin'))
    OR is_super_admin()
  );

-- --------------------------------------------------------------------------
-- leads
-- --------------------------------------------------------------------------

CREATE POLICY leads_select_admin ON leads
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY leads_select_agent ON leads
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND EXISTS (
      SELECT 1 FROM agents
      WHERE agents.id = leads.assigned_agent_id
        AND agents.profile_id = auth.uid()
    )
  );

CREATE POLICY leads_super_admin ON leads
  FOR ALL TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

CREATE POLICY leads_insert ON leads
  FOR INSERT TO authenticated
  WITH CHECK (organization_id = get_user_org_id());

CREATE POLICY leads_update_admin ON leads
  FOR UPDATE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  )
  WITH CHECK (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY leads_update_agent ON leads
  FOR UPDATE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND EXISTS (
      SELECT 1 FROM agents
      WHERE agents.id = leads.assigned_agent_id
        AND agents.profile_id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id = get_user_org_id()
    AND EXISTS (
      SELECT 1 FROM agents
      WHERE agents.id = leads.assigned_agent_id
        AND agents.profile_id = auth.uid()
    )
  );

CREATE POLICY leads_delete_admin ON leads
  FOR DELETE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

-- --------------------------------------------------------------------------
-- lead_assignments
-- --------------------------------------------------------------------------

CREATE POLICY la_select_admin ON lead_assignments
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY la_select_agent ON lead_assignments
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
  );

CREATE POLICY la_super_admin ON lead_assignments
  FOR ALL TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

CREATE POLICY la_insert_admin ON lead_assignments
  FOR INSERT TO authenticated
  WITH CHECK (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY la_update_admin ON lead_assignments
  FOR UPDATE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  )
  WITH CHECK (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY la_delete_admin ON lead_assignments
  FOR DELETE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

-- --------------------------------------------------------------------------
-- lead_stage_history
-- --------------------------------------------------------------------------

CREATE POLICY lsh_select_admin ON lead_stage_history
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY lsh_select_agent ON lead_stage_history
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND lead_id IN (
      SELECT id FROM leads
      WHERE assigned_agent_id IN (
        SELECT id FROM agents WHERE profile_id = auth.uid()
      )
    )
  );

CREATE POLICY lsh_super_admin ON lead_stage_history
  FOR ALL TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

CREATE POLICY lsh_insert ON lead_stage_history
  FOR INSERT TO authenticated
  WITH CHECK (organization_id = get_user_org_id());

-- --------------------------------------------------------------------------
-- follow_up_reminders
-- --------------------------------------------------------------------------

CREATE POLICY fr_select ON follow_up_reminders
  FOR SELECT TO authenticated
  USING (organization_id = get_user_org_id());

CREATE POLICY fr_insert ON follow_up_reminders
  FOR INSERT TO authenticated
  WITH CHECK (organization_id = get_user_org_id());

CREATE POLICY fr_update ON follow_up_reminders
  FOR UPDATE TO authenticated
  USING (organization_id = get_user_org_id())
  WITH CHECK (organization_id = get_user_org_id());

CREATE POLICY fr_delete ON follow_up_reminders
  FOR DELETE TO authenticated
  USING (organization_id = get_user_org_id());

CREATE POLICY fr_super_admin ON follow_up_reminders
  FOR ALL TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

-- --------------------------------------------------------------------------
-- notification_log
-- --------------------------------------------------------------------------

CREATE POLICY nl_select_own ON notification_log
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND recipient_id = auth.uid()
  );

CREATE POLICY nl_select_admin ON notification_log
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY nl_super_admin ON notification_log
  FOR ALL TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

-- --------------------------------------------------------------------------
-- properties
-- --------------------------------------------------------------------------

CREATE POLICY properties_select ON properties
  FOR SELECT TO authenticated
  USING (organization_id = get_user_org_id());

CREATE POLICY properties_insert ON properties
  FOR INSERT TO authenticated
  WITH CHECK (organization_id = get_user_org_id());

CREATE POLICY properties_update_admin ON properties
  FOR UPDATE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  )
  WITH CHECK (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY properties_update_agent ON properties
  FOR UPDATE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND listed_by = auth.uid()
  )
  WITH CHECK (
    organization_id = get_user_org_id()
    AND listed_by = auth.uid()
  );

CREATE POLICY properties_delete_admin ON properties
  FOR DELETE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY properties_super_admin ON properties
  FOR ALL TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

-- --------------------------------------------------------------------------
-- documents
-- --------------------------------------------------------------------------

CREATE POLICY documents_select_admin ON documents
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY documents_select_agent ON documents
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND (
      uploaded_by = auth.uid()
      OR lead_id IN (
        SELECT id FROM leads
        WHERE assigned_agent_id IN (
          SELECT id FROM agents WHERE profile_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY documents_super_admin ON documents
  FOR ALL TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

CREATE POLICY documents_insert ON documents
  FOR INSERT TO authenticated
  WITH CHECK (organization_id = get_user_org_id());

CREATE POLICY documents_delete_admin ON documents
  FOR DELETE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY documents_delete_own ON documents
  FOR DELETE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND uploaded_by = auth.uid()
  );

-- --------------------------------------------------------------------------
-- commissions
-- --------------------------------------------------------------------------

CREATE POLICY commissions_select_admin ON commissions
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY commissions_select_agent ON commissions
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
  );

CREATE POLICY commissions_super_admin ON commissions
  FOR ALL TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

CREATE POLICY commissions_insert_admin ON commissions
  FOR INSERT TO authenticated
  WITH CHECK (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY commissions_update_admin ON commissions
  FOR UPDATE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  )
  WITH CHECK (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY commissions_delete_admin ON commissions
  FOR DELETE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

-- --------------------------------------------------------------------------
-- messages
-- --------------------------------------------------------------------------

CREATE POLICY messages_select_admin ON messages
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY messages_select_agent ON messages
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND (
      agent_id IN (SELECT id FROM agents WHERE profile_id = auth.uid())
      OR lead_id IN (
        SELECT id FROM leads
        WHERE assigned_agent_id IN (
          SELECT id FROM agents WHERE profile_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY messages_super_admin ON messages
  FOR ALL TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

CREATE POLICY messages_insert ON messages
  FOR INSERT TO authenticated
  WITH CHECK (organization_id = get_user_org_id());

-- --------------------------------------------------------------------------
-- message_templates
-- --------------------------------------------------------------------------

CREATE POLICY templates_select_admin ON message_templates
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY templates_select_agent ON message_templates
  FOR SELECT TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND is_active = true
  );

CREATE POLICY templates_super_admin ON message_templates
  FOR ALL TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

CREATE POLICY templates_insert_admin ON message_templates
  FOR INSERT TO authenticated
  WITH CHECK (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY templates_update_admin ON message_templates
  FOR UPDATE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  )
  WITH CHECK (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );

CREATE POLICY templates_delete_admin ON message_templates
  FOR DELETE TO authenticated
  USING (
    organization_id = get_user_org_id()
    AND get_user_org_role() IN ('owner', 'admin')
  );
