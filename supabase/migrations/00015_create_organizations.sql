-- =============================================================================
-- Migration: 00015_create_organizations
-- Description: BrokerHub multi-tenant SaaS conversion - Create organization,
--              membership, invitation, subscription plan, and subscription tables.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. ORGANIZATIONS
-- ---------------------------------------------------------------------------
CREATE TABLE organizations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    slug text NOT NULL UNIQUE,
    logo_url text,
    brand_primary text,   -- HSL value e.g. '222.2 47.4% 11.2%'
    brand_secondary text,
    owner_id uuid REFERENCES profiles(id),
    is_active boolean NOT NULL DEFAULT true,
    metadata jsonb NOT NULL DEFAULT '{}',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Slug format: lowercase alphanumeric with hyphens, 3-63 chars
ALTER TABLE organizations
    ADD CONSTRAINT organizations_slug_format
    CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$');

-- Prevent use of reserved subdomains / slugs
ALTER TABLE organizations
    ADD CONSTRAINT organizations_slug_not_reserved
    CHECK (slug NOT IN (
        'www', 'app', 'admin', 'api', 'mail', 'blog',
        'docs', 'help', 'support', 'status', 'billing',
        'login', 'signup', 'auth'
    ));

CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organizations_owner_id ON organizations(owner_id);

-- Auto-update updated_at on row change
CREATE TRIGGER set_organizations_updated_at
    BEFORE UPDATE ON organizations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- RLS
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

-- Super admin bypass: full access
CREATE POLICY "Super admins have full access to organizations"
    ON organizations
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
              AND profiles.role = 'super_admin'
        )
    );

-- SELECT: authenticated users can see orgs they belong to
CREATE POLICY "Members can view their organizations"
    ON organizations
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM organization_members
            WHERE organization_members.organization_id = organizations.id
              AND organization_members.profile_id = auth.uid()
              AND organization_members.is_active = true
        )
    );

-- INSERT: any authenticated user can create an organization
CREATE POLICY "Authenticated users can create organizations"
    ON organizations
    FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

-- UPDATE: only the org owner or super_admin
CREATE POLICY "Owners can update their organizations"
    ON organizations
    FOR UPDATE
    USING (owner_id = auth.uid());

-- No DELETE policy - orgs are deactivated, never deleted via client


-- ---------------------------------------------------------------------------
-- 2. ORGANIZATION MEMBERS
-- ---------------------------------------------------------------------------
CREATE TABLE organization_members (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    role text NOT NULL DEFAULT 'agent' CHECK (role IN ('owner', 'admin', 'agent')),
    invited_by uuid REFERENCES profiles(id),
    joined_at timestamptz NOT NULL DEFAULT now(),
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE organization_members
    ADD CONSTRAINT organization_members_unique_membership
    UNIQUE (organization_id, profile_id);

CREATE INDEX idx_organization_members_org_id ON organization_members(organization_id);
CREATE INDEX idx_organization_members_profile_id ON organization_members(profile_id);

-- RLS
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;

-- Super admin bypass
CREATE POLICY "Super admins have full access to organization_members"
    ON organization_members
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
              AND profiles.role = 'super_admin'
        )
    );

-- SELECT: members can see other members in their org
CREATE POLICY "Members can view fellow members"
    ON organization_members
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM organization_members AS om
            WHERE om.organization_id = organization_members.organization_id
              AND om.profile_id = auth.uid()
              AND om.is_active = true
        )
    );

-- INSERT: org owner or admin can add members
CREATE POLICY "Owners and admins can add members"
    ON organization_members
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM organization_members AS om
            WHERE om.organization_id = organization_members.organization_id
              AND om.profile_id = auth.uid()
              AND om.role IN ('owner', 'admin')
              AND om.is_active = true
        )
    );

-- UPDATE: org owner or admin can update roles
CREATE POLICY "Owners and admins can update member roles"
    ON organization_members
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM organization_members AS om
            WHERE om.organization_id = organization_members.organization_id
              AND om.profile_id = auth.uid()
              AND om.role IN ('owner', 'admin')
              AND om.is_active = true
        )
    );

-- DELETE: only org owner can remove members
CREATE POLICY "Owners can remove members"
    ON organization_members
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM organization_members AS om
            WHERE om.organization_id = organization_members.organization_id
              AND om.profile_id = auth.uid()
              AND om.role = 'owner'
              AND om.is_active = true
        )
    );


-- ---------------------------------------------------------------------------
-- 3. ORGANIZATION INVITATIONS
-- ---------------------------------------------------------------------------
CREATE TABLE organization_invitations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    email text NOT NULL,
    role text NOT NULL DEFAULT 'agent' CHECK (role IN ('admin', 'agent')),
    token text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
    invited_by uuid NOT NULL REFERENCES profiles(id),
    expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
    accepted_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_organization_invitations_org_id ON organization_invitations(organization_id);
CREATE INDEX idx_organization_invitations_email ON organization_invitations(email);
CREATE INDEX idx_organization_invitations_token ON organization_invitations(token);

-- Prevent duplicate pending invitations for the same email within an org
CREATE UNIQUE INDEX idx_organization_invitations_pending
    ON organization_invitations(organization_id, email)
    WHERE accepted_at IS NULL;

-- Auto-update updated_at
CREATE TRIGGER set_organization_invitations_updated_at
    BEFORE UPDATE ON organization_invitations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- RLS
ALTER TABLE organization_invitations ENABLE ROW LEVEL SECURITY;

-- Super admin bypass
CREATE POLICY "Super admins have full access to organization_invitations"
    ON organization_invitations
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
              AND profiles.role = 'super_admin'
        )
    );

-- SELECT: org members can see their org's invitations
CREATE POLICY "Members can view org invitations"
    ON organization_invitations
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM organization_members AS om
            WHERE om.organization_id = organization_invitations.organization_id
              AND om.profile_id = auth.uid()
              AND om.is_active = true
        )
    );

-- INSERT: org owner or admin can create invitations
CREATE POLICY "Owners and admins can create invitations"
    ON organization_invitations
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM organization_members AS om
            WHERE om.organization_id = organization_invitations.organization_id
              AND om.profile_id = auth.uid()
              AND om.role IN ('owner', 'admin')
              AND om.is_active = true
        )
    );

-- UPDATE: any authenticated user can accept an invitation (token-based)
CREATE POLICY "Authenticated users can accept invitations"
    ON organization_invitations
    FOR UPDATE
    USING (auth.uid() IS NOT NULL);

-- DELETE: org owner or admin can revoke invitations
CREATE POLICY "Owners and admins can delete invitations"
    ON organization_invitations
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM organization_members AS om
            WHERE om.organization_id = organization_invitations.organization_id
              AND om.profile_id = auth.uid()
              AND om.role IN ('owner', 'admin')
              AND om.is_active = true
        )
    );


-- ---------------------------------------------------------------------------
-- 4. SUBSCRIPTION PLANS
-- ---------------------------------------------------------------------------
CREATE TABLE subscription_plans (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    slug text NOT NULL UNIQUE,
    price_monthly numeric(10,2) NOT NULL DEFAULT 0,
    price_yearly numeric(10,2) NOT NULL DEFAULT 0,
    max_agents integer NOT NULL DEFAULT 3,
    max_leads integer NOT NULL DEFAULT 100,
    max_storage_mb integer NOT NULL DEFAULT 250,
    features jsonb NOT NULL DEFAULT '{"white_label": false, "api_access": false, "priority_support": false}',
    razorpay_plan_id_monthly text,
    razorpay_plan_id_yearly text,
    is_active boolean NOT NULL DEFAULT true,
    display_order integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Auto-update updated_at
CREATE TRIGGER set_subscription_plans_updated_at
    BEFORE UPDATE ON subscription_plans
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- RLS
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;

-- Super admin bypass
CREATE POLICY "Super admins have full access to subscription_plans"
    ON subscription_plans
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
              AND profiles.role = 'super_admin'
        )
    );

-- SELECT: all authenticated users can view plans
CREATE POLICY "Authenticated users can view subscription plans"
    ON subscription_plans
    FOR SELECT
    USING (auth.uid() IS NOT NULL);

-- No INSERT / UPDATE / DELETE policies for non-super-admin users.
-- Plans are managed exclusively by super admins via the service-role client.


-- ---------------------------------------------------------------------------
-- 5. SUBSCRIPTIONS
-- ---------------------------------------------------------------------------
CREATE TABLE subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL UNIQUE REFERENCES organizations(id) ON DELETE CASCADE,
    plan_id uuid NOT NULL REFERENCES subscription_plans(id),
    status text NOT NULL DEFAULT 'trialing' CHECK (status IN ('trialing', 'active', 'past_due', 'cancelled', 'expired')),
    billing_cycle text CHECK (billing_cycle IN ('monthly', 'yearly')),
    razorpay_subscription_id text,
    razorpay_customer_id text,
    current_period_start timestamptz,
    current_period_end timestamptz,
    trial_ends_at timestamptz,
    cancelled_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_subscriptions_org_id ON subscriptions(organization_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);

-- Auto-update updated_at
CREATE TRIGGER set_subscriptions_updated_at
    BEFORE UPDATE ON subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- RLS
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Super admin bypass
CREATE POLICY "Super admins have full access to subscriptions"
    ON subscriptions
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
              AND profiles.role = 'super_admin'
        )
    );

-- SELECT: org members can see their org's subscription
CREATE POLICY "Members can view their org subscription"
    ON subscriptions
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM organization_members AS om
            WHERE om.organization_id = subscriptions.organization_id
              AND om.profile_id = auth.uid()
              AND om.is_active = true
        )
    );

-- No INSERT / UPDATE / DELETE policies for regular users.
-- Subscriptions are managed by server-side code and Razorpay webhooks
-- using the service-role (admin) client.
