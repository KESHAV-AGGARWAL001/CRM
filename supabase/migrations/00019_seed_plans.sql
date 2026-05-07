-- =============================================================================
-- Migration: 00019_seed_plans
-- Description: Seed the three default subscription plans for BrokerHub.
--              Prices are in INR (paise-friendly whole numbers for Razorpay).
--              A value of -1 for max_agents, max_leads, or max_storage_mb
--              means "unlimited" and is enforced in application logic.
-- =============================================================================

INSERT INTO subscription_plans (
    name,
    slug,
    price_monthly,
    price_yearly,
    max_agents,
    max_leads,
    max_storage_mb,
    features,
    display_order
) VALUES
    (
        'Free',
        'free',
        0,
        0,
        3,
        100,
        250,
        '{"white_label": false, "api_access": false, "priority_support": false}',
        1
    ),
    (
        'Pro',
        'pro',
        1999,
        19999,
        15,
        2500,
        10240,
        '{"white_label": true, "api_access": true, "priority_support": false}',
        2
    ),
    (
        'Enterprise',
        'enterprise',
        4999,
        49999,
        -1,
        -1,
        -1,
        '{"white_label": true, "api_access": true, "priority_support": true}',
        3
    );
