-- Migration: 00003_create_leads
-- Description: Create leads table for tracking property inquiries

CREATE TABLE leads (
    id                  uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
    name                text          NOT NULL,
    phone               text          NOT NULL,
    email               text,
    property_interest   text,
    budget_min          numeric(15,2),
    budget_max          numeric(15,2),
    source              text          NOT NULL
                                      CHECK (source IN (
                                          'referral', 'website', 'walk-in',
                                          'social_media', 'property_portal',
                                          'newspaper', 'other'
                                      )),
    preferred_location  text,
    property_type       text          NOT NULL
                                      CHECK (property_type IN ('rent', 'buy', 'commercial')),
    expected_timeline   text,
    stage               text          NOT NULL DEFAULT 'new'
                                      CHECK (stage IN (
                                          'new', 'contacted', 'site_visit_scheduled',
                                          'site_visit_done', 'negotiation', 'booking',
                                          'converted', 'lost'
                                      )),
    notes               text,
    assigned_agent_id   uuid          REFERENCES agents(id) ON DELETE SET NULL,
    created_by          uuid          REFERENCES profiles(id),
    lost_reason         text,
    created_at          timestamptz   NOT NULL DEFAULT now(),
    updated_at          timestamptz   NOT NULL DEFAULT now()
);

-- Indexes for common query patterns
CREATE INDEX idx_leads_stage            ON leads (stage);
CREATE INDEX idx_leads_assigned_agent   ON leads (assigned_agent_id);
CREATE INDEX idx_leads_source           ON leads (source);
CREATE INDEX idx_leads_created_at       ON leads (created_at DESC);
CREATE INDEX idx_leads_property_type    ON leads (property_type);

COMMENT ON TABLE leads IS 'Property inquiry leads with lifecycle tracking';
