-- Migration: 00005_create_lead_stage_history
-- Description: Create lead_stage_history table for tracking stage transitions

CREATE TABLE lead_stage_history (
    id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id     uuid        NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    from_stage  text,
    to_stage    text        NOT NULL,
    changed_by  uuid        REFERENCES profiles(id),
    changed_at  timestamptz NOT NULL DEFAULT now(),
    notes       text
);

COMMENT ON TABLE lead_stage_history IS 'Audit trail of lead stage transitions';
