-- Migration: 00002_create_agents
-- Description: Create agents table for property management agents

CREATE TABLE agents (
    id                  uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id          uuid        NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
    areas_covered       text[]      DEFAULT '{}',
    specializations     text[]      DEFAULT '{}',
    max_active_leads    int         DEFAULT 50,
    current_lead_count  int         DEFAULT 0,
    is_available        boolean     NOT NULL DEFAULT true,
    last_assigned_at    timestamptz,
    created_at          timestamptz NOT NULL DEFAULT now(),
    updated_at          timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE agents IS 'Agent details linked to user profiles';
