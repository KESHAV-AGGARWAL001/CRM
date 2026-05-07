-- Migration: 00007_create_notification_log
-- Description: Create notification_log table for tracking all notifications

CREATE TABLE notification_log (
    id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id    uuid        NOT NULL REFERENCES profiles(id),
    type            text        NOT NULL,
    subject         text        NOT NULL,
    body            text,
    status          text        NOT NULL DEFAULT 'pending',
    metadata        jsonb       DEFAULT '{}',
    created_at      timestamptz NOT NULL DEFAULT now(),
    sent_at         timestamptz
);

COMMENT ON TABLE notification_log IS 'Log of all notifications sent to users';
