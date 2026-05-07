-- ============================================================
-- Migration 00020: Enforce NOT NULL on organization_id columns
-- ============================================================
-- IMPORTANT: Run this ONLY after backfilling organization_id on
-- all existing rows. Any rows with NULL organization_id will
-- cause this migration to fail.
--
-- Backfill example (replace ORG_ID with your org's actual ID):
--   UPDATE profiles SET organization_id = 'ORG_ID' WHERE organization_id IS NULL;
--   UPDATE agents SET organization_id = 'ORG_ID' WHERE organization_id IS NULL;
--   ... repeat for all tables ...
-- ============================================================

-- Profiles
ALTER TABLE profiles ALTER COLUMN organization_id SET NOT NULL;

-- Agents
ALTER TABLE agents ALTER COLUMN organization_id SET NOT NULL;

-- Leads
ALTER TABLE leads ALTER COLUMN organization_id SET NOT NULL;

-- Lead Assignments
ALTER TABLE lead_assignments ALTER COLUMN organization_id SET NOT NULL;

-- Lead Stage History
ALTER TABLE lead_stage_history ALTER COLUMN organization_id SET NOT NULL;

-- Follow-Up Reminders
ALTER TABLE follow_up_reminders ALTER COLUMN organization_id SET NOT NULL;

-- Notification Log
ALTER TABLE notification_log ALTER COLUMN organization_id SET NOT NULL;

-- Properties
ALTER TABLE properties ALTER COLUMN organization_id SET NOT NULL;

-- Documents
ALTER TABLE documents ALTER COLUMN organization_id SET NOT NULL;

-- Commissions
ALTER TABLE commissions ALTER COLUMN organization_id SET NOT NULL;

-- Messages
ALTER TABLE messages ALTER COLUMN organization_id SET NOT NULL;

-- Message Templates
ALTER TABLE message_templates ALTER COLUMN organization_id SET NOT NULL;
