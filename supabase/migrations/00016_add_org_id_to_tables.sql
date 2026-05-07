-- =============================================================================
-- Migration: 00016_add_org_id_to_tables
-- Description: Add organization_id foreign key to all 12 existing tables to
--              support multi-tenancy. Also updates the profiles role constraint
--              to include the new 'owner' role.
--
-- IMPORTANT: The organization_id columns are added as NULLABLE. Before setting
-- them to NOT NULL, you MUST backfill existing rows with the correct
-- organization_id value. A typical approach:
--
--   1. Create a default organization for existing data.
--   2. UPDATE each table SET organization_id = '<default_org_id>'
--      WHERE organization_id IS NULL;
--   3. Then run:
--      ALTER TABLE <table> ALTER COLUMN organization_id SET NOT NULL;
--
-- This backfill should be handled in a separate data-migration script or
-- a one-time admin operation BEFORE enforcing NOT NULL.
-- =============================================================================


-- ---------------------------------------------------------------------------
-- Update profiles role constraint to include 'owner' role
-- ---------------------------------------------------------------------------
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check
    CHECK (role IN ('super_admin', 'owner', 'admin', 'agent'));


-- ---------------------------------------------------------------------------
-- 1. profiles
-- ---------------------------------------------------------------------------
ALTER TABLE profiles
    ADD COLUMN organization_id uuid REFERENCES organizations(id);

CREATE INDEX idx_profiles_org_id ON profiles(organization_id);


-- ---------------------------------------------------------------------------
-- 2. agents
-- ---------------------------------------------------------------------------
ALTER TABLE agents
    ADD COLUMN organization_id uuid REFERENCES organizations(id);

CREATE INDEX idx_agents_org_id ON agents(organization_id);


-- ---------------------------------------------------------------------------
-- 3. leads
-- ---------------------------------------------------------------------------
ALTER TABLE leads
    ADD COLUMN organization_id uuid REFERENCES organizations(id);

CREATE INDEX idx_leads_org_id ON leads(organization_id);


-- ---------------------------------------------------------------------------
-- 4. lead_assignments
-- ---------------------------------------------------------------------------
ALTER TABLE lead_assignments
    ADD COLUMN organization_id uuid REFERENCES organizations(id);

CREATE INDEX idx_lead_assignments_org_id ON lead_assignments(organization_id);


-- ---------------------------------------------------------------------------
-- 5. lead_stage_history
-- ---------------------------------------------------------------------------
ALTER TABLE lead_stage_history
    ADD COLUMN organization_id uuid REFERENCES organizations(id);

CREATE INDEX idx_lead_stage_history_org_id ON lead_stage_history(organization_id);


-- ---------------------------------------------------------------------------
-- 6. follow_up_reminders
-- ---------------------------------------------------------------------------
ALTER TABLE follow_up_reminders
    ADD COLUMN organization_id uuid REFERENCES organizations(id);

CREATE INDEX idx_follow_up_reminders_org_id ON follow_up_reminders(organization_id);


-- ---------------------------------------------------------------------------
-- 7. notification_log
-- ---------------------------------------------------------------------------
ALTER TABLE notification_log
    ADD COLUMN organization_id uuid REFERENCES organizations(id);

CREATE INDEX idx_notification_log_org_id ON notification_log(organization_id);


-- ---------------------------------------------------------------------------
-- 8. properties
-- ---------------------------------------------------------------------------
ALTER TABLE properties
    ADD COLUMN organization_id uuid REFERENCES organizations(id);

CREATE INDEX idx_properties_org_id ON properties(organization_id);


-- ---------------------------------------------------------------------------
-- 9. documents
-- ---------------------------------------------------------------------------
ALTER TABLE documents
    ADD COLUMN organization_id uuid REFERENCES organizations(id);

CREATE INDEX idx_documents_org_id ON documents(organization_id);


-- ---------------------------------------------------------------------------
-- 10. commissions
-- ---------------------------------------------------------------------------
ALTER TABLE commissions
    ADD COLUMN organization_id uuid REFERENCES organizations(id);

CREATE INDEX idx_commissions_org_id ON commissions(organization_id);


-- ---------------------------------------------------------------------------
-- 11. messages
-- ---------------------------------------------------------------------------
ALTER TABLE messages
    ADD COLUMN organization_id uuid REFERENCES organizations(id);

CREATE INDEX idx_messages_org_id ON messages(organization_id);


-- ---------------------------------------------------------------------------
-- 12. message_templates
-- ---------------------------------------------------------------------------
ALTER TABLE message_templates
    ADD COLUMN organization_id uuid REFERENCES organizations(id);

CREATE INDEX idx_message_templates_org_id ON message_templates(organization_id);
