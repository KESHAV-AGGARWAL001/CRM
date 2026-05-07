-- Migration: 00006_create_follow_up_reminders
-- Description: Create follow_up_reminders table for agent task management

CREATE TABLE follow_up_reminders (
    id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id         uuid        NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    agent_id        uuid        NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    reminder_date   timestamptz NOT NULL,
    message         text,
    is_completed    boolean     NOT NULL DEFAULT false,
    created_at      timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE follow_up_reminders IS 'Scheduled follow-up reminders for agents';
