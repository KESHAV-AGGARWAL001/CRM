-- Migration: 00004_create_lead_assignments
-- Description: Create lead_assignments table for tracking agent assignments

CREATE TABLE lead_assignments (
    id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id         uuid        NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    agent_id        uuid        NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    assigned_by     uuid        REFERENCES profiles(id),
    assignment_type text        NOT NULL
                                CHECK (assignment_type IN ('auto', 'manual')),
    assigned_at     timestamptz NOT NULL DEFAULT now(),
    unassigned_at   timestamptz,
    is_current      boolean     NOT NULL DEFAULT true
);

-- Partial index for quickly finding the current assignment of a lead
CREATE INDEX idx_lead_assignments_current
    ON lead_assignments (lead_id)
    WHERE is_current = true;

COMMENT ON TABLE lead_assignments IS 'History of lead-to-agent assignments';
