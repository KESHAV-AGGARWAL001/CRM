export const MOCK_ORG_ID = "org-11111111-1111-1111-1111-111111111111";
export const MOCK_USER_ID = "usr-22222222-2222-2222-2222-222222222222";
export const MOCK_AGENT_USER_ID = "usr-33333333-3333-3333-3333-333333333333";
export const MOCK_LEAD_ID = "led-44444444-4444-4444-4444-444444444444";
export const MOCK_AGENT_ID = "agt-55555555-5555-5555-5555-555555555555";
export const MOCK_PROPERTY_ID = "prp-66666666-6666-6666-6666-666666666666";
export const MOCK_COMMISSION_ID = "com-77777777-7777-7777-7777-777777777777";
export const MOCK_PLAN_ID = "pln-88888888-8888-8888-8888-888888888888";
export const MOCK_SUB_ID = "sub-99999999-9999-9999-9999-999999999999";

export const MOCK_USER = {
  id: MOCK_USER_ID,
  email: "owner@brokerhub.com",
};

export const MOCK_PROFILE = {
  id: MOCK_USER_ID,
  email: "owner@brokerhub.com",
  full_name: "Rajesh Kumar",
  phone: "+919876543210",
  avatar_url: null,
  role: "owner" as const,
  is_active: true,
  organization_id: MOCK_ORG_ID,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

export const MOCK_AGENT_PROFILE = {
  ...MOCK_PROFILE,
  id: MOCK_AGENT_USER_ID,
  email: "agent@brokerhub.com",
  full_name: "Priya Sharma",
  role: "agent" as const,
};

export const MOCK_ORG = {
  id: MOCK_ORG_ID,
  name: "Kumar Properties",
  slug: "kumar-properties",
  logo_url: null,
  brand_primary: null,
  brand_secondary: null,
  owner_id: MOCK_USER_ID,
  is_active: true,
  metadata: {},
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

export const MOCK_MEMBERSHIP = {
  id: "mem-00000001",
  organization_id: MOCK_ORG_ID,
  profile_id: MOCK_USER_ID,
  role: "owner" as const,
  invited_by: null,
  joined_at: "2025-01-01T00:00:00Z",
  is_active: true,
  created_at: "2025-01-01T00:00:00Z",
};

export const MOCK_LEAD = {
  id: MOCK_LEAD_ID,
  name: "Amit Patel",
  email: "amit@example.com",
  phone: "+919123456789",
  source: "website" as const,
  property_type: "buy" as const,
  budget_min: 5000000,
  budget_max: 10000000,
  preferred_location: "Andheri West",
  property_size: "2 BHK",
  timeline: "3 months",
  stage: "new" as const,
  notes: "Looking for a 2BHK near station",
  tags: ["premium"],
  metadata: null,
  assigned_agent_id: MOCK_AGENT_ID,
  created_by: MOCK_USER_ID,
  organization_id: MOCK_ORG_ID,
  created_at: "2025-01-15T10:00:00Z",
  updated_at: "2025-01-15T10:00:00Z",
};

export const MOCK_AGENT = {
  id: MOCK_AGENT_ID,
  profile_id: MOCK_AGENT_USER_ID,
  specializations: ["residential", "luxury"],
  territories: ["Mumbai", "Thane"],
  max_leads: 50,
  current_lead_count: 5,
  is_available: true,
  organization_id: MOCK_ORG_ID,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
  profiles: {
    full_name: "Priya Sharma",
    email: "agent@brokerhub.com",
    phone: "+919876000000",
    avatar_url: null,
    is_active: true,
  },
};

export const MOCK_PROPERTY = {
  id: MOCK_PROPERTY_ID,
  title: "2 BHK Apartment in Andheri",
  description: "Spacious apartment with sea view",
  address: "123 Link Road",
  city: "Mumbai",
  state: "Maharashtra",
  pincode: "400058",
  property_type: "apartment" as const,
  listing_type: "sale" as const,
  price: 8500000,
  area_sqft: 850,
  bedrooms: 2,
  bathrooms: 2,
  furnishing: "semi-furnished" as const,
  amenities: ["gym", "pool", "parking"],
  images: [],
  status: "available" as const,
  owner_name: "Suresh Shah",
  owner_phone: "+919800000001",
  owner_email: "suresh@example.com",
  listed_by: MOCK_USER_ID,
  organization_id: MOCK_ORG_ID,
  created_at: "2025-01-10T00:00:00Z",
  updated_at: "2025-01-10T00:00:00Z",
};

export const MOCK_COMMISSION = {
  id: MOCK_COMMISSION_ID,
  lead_id: MOCK_LEAD_ID,
  agent_id: MOCK_AGENT_ID,
  property_id: MOCK_PROPERTY_ID,
  deal_value: 8500000,
  commission_rate: 2,
  commission_amount: 170000,
  status: "pending" as const,
  paid_date: null,
  payment_reference: null,
  notes: "Standard commission",
  created_by: MOCK_USER_ID,
  organization_id: MOCK_ORG_ID,
  created_at: "2025-02-01T00:00:00Z",
  updated_at: "2025-02-01T00:00:00Z",
};

export const MOCK_DOCUMENT = {
  id: "doc-00000001",
  lead_id: MOCK_LEAD_ID,
  property_id: null,
  name: "ID Proof.pdf",
  file_url: "https://storage.example.com/org/doc.pdf",
  file_type: "application/pdf",
  file_size: 1048576,
  category: "id_proof" as const,
  uploaded_by: MOCK_USER_ID,
  organization_id: MOCK_ORG_ID,
  created_at: "2025-01-20T00:00:00Z",
  updated_at: "2025-01-20T00:00:00Z",
};

export const MOCK_REMINDER = {
  id: "rem-00000001",
  lead_id: MOCK_LEAD_ID,
  agent_id: MOCK_AGENT_ID,
  reminder_date: "2025-02-15T10:00:00Z",
  reminder_type: "call" as const,
  message: "Follow up on site visit",
  is_completed: false,
  organization_id: MOCK_ORG_ID,
  created_at: "2025-01-20T00:00:00Z",
  updated_at: "2025-01-20T00:00:00Z",
};

export const MOCK_MESSAGE = {
  id: "msg-00000001",
  lead_id: MOCK_LEAD_ID,
  agent_id: MOCK_AGENT_ID,
  channel: "whatsapp" as const,
  direction: "outbound" as const,
  content: "Hi Amit, following up on your property inquiry.",
  status: "sent" as const,
  external_id: null,
  template_name: null,
  metadata: {},
  organization_id: MOCK_ORG_ID,
  created_at: "2025-01-20T12:00:00Z",
};

export const MOCK_TEMPLATE = {
  id: "tpl-00000001",
  name: "Follow Up",
  channel: "whatsapp" as const,
  content: "Hi {{name}}, this is a follow up regarding {{property}}.",
  variables: ["name", "property"],
  is_active: true,
  created_by: MOCK_USER_ID,
  organization_id: MOCK_ORG_ID,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

export const MOCK_PLAN_FREE = {
  id: MOCK_PLAN_ID,
  name: "Free",
  slug: "free" as const,
  price_monthly: 0,
  price_yearly: 0,
  max_agents: 3,
  max_leads: 100,
  max_storage_mb: 250,
  features: {},
  razorpay_plan_id_monthly: null,
  razorpay_plan_id_yearly: null,
  is_active: true,
  display_order: 1,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

export const MOCK_PLAN_PRO = {
  ...MOCK_PLAN_FREE,
  id: "pln-pro-00001",
  name: "Pro",
  slug: "pro" as const,
  price_monthly: 1999,
  price_yearly: 19999,
  max_agents: 15,
  max_leads: 2500,
  max_storage_mb: 10240,
  features: { white_label: true, api_access: true },
  display_order: 2,
};

export const MOCK_PLAN_ENTERPRISE = {
  ...MOCK_PLAN_FREE,
  id: "pln-ent-00001",
  name: "Enterprise",
  slug: "enterprise" as const,
  price_monthly: 4999,
  price_yearly: 49999,
  max_agents: -1,
  max_leads: -1,
  max_storage_mb: -1,
  features: { white_label: true, api_access: true, priority_support: true },
  display_order: 3,
};

export const MOCK_SUBSCRIPTION = {
  id: MOCK_SUB_ID,
  organization_id: MOCK_ORG_ID,
  plan_id: MOCK_PLAN_ID,
  status: "active" as const,
  billing_cycle: null,
  razorpay_subscription_id: null,
  razorpay_customer_id: null,
  current_period_start: null,
  current_period_end: null,
  trial_ends_at: null,
  cancelled_at: null,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
  subscription_plans: MOCK_PLAN_FREE,
};

export const MOCK_INVITATION = {
  id: "inv-00000001",
  organization_id: MOCK_ORG_ID,
  email: "newagent@example.com",
  role: "agent" as const,
  token: "invite-token-abc123",
  invited_by: MOCK_USER_ID,
  expires_at: "2025-02-01T00:00:00Z",
  accepted_at: null,
  created_at: "2025-01-25T00:00:00Z",
  updated_at: "2025-01-25T00:00:00Z",
};

export const MOCK_NOTIFICATION = {
  id: "ntf-00000001",
  recipient_id: MOCK_AGENT_USER_ID,
  type: "email" as const,
  title: "New Lead Assigned",
  message: "You have been assigned a new lead: Amit Patel",
  is_read: false,
  metadata: {},
  organization_id: MOCK_ORG_ID,
  created_at: "2025-01-20T00:00:00Z",
};

// Helper: creates a mock Supabase client with chainable methods
export function createMockSupabase(overrides: {
  data?: unknown;
  error?: { message: string } | null;
  count?: number | null;
} = {}) {
  const { data = null, error = null, count = null } = overrides;

  const result = { data, error, count };

  const chain: Record<string, unknown> = {};
  const methods = [
    "from", "select", "insert", "update", "delete", "upsert",
    "eq", "neq", "gt", "gte", "lt", "lte", "like", "ilike",
    "in", "is", "not", "or", "and", "filter",
    "order", "limit", "range", "single", "maybeSingle",
    "csv", "returns",
  ];

  for (const method of methods) {
    chain[method] = vi.fn().mockReturnValue(chain);
  }

  // Terminal methods that return the result
  chain.single = vi.fn().mockResolvedValue(result);
  chain.maybeSingle = vi.fn().mockResolvedValue(result);

  // Make the chain itself thenable (for queries without .single())
  chain.then = (resolve: (val: unknown) => void) => resolve(result);

  // Storage mock
  const storageBucket: Record<string, unknown> = {};
  const storageMethods = ["upload", "remove", "download", "getPublicUrl"];
  for (const method of storageMethods) {
    storageBucket[method] = vi.fn().mockReturnValue(
      method === "getPublicUrl"
        ? { data: { publicUrl: "https://storage.example.com/file" } }
        : { data: null, error: null }
    );
  }

  const storage = {
    from: vi.fn().mockReturnValue(storageBucket),
  };

  // Auth mock
  const auth = {
    getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
    admin: {
      createUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
    },
  };

  // RPC mock
  const rpc = vi.fn().mockResolvedValue({ data: null, error: null });

  return {
    ...chain,
    storage,
    auth,
    rpc,
    _result: result,
    _setResult: (newResult: typeof result) => {
      Object.assign(result, newResult);
    },
  } as unknown as ReturnType<typeof vi.fn> & Record<string, unknown>;
}

// Helper: creates authenticated auth result for API route tests
export function createMockAuthResult(overrides: {
  orgRole?: "owner" | "admin" | "agent";
  supabase?: unknown;
} = {}) {
  return {
    success: true as const,
    data: {
      user: MOCK_USER,
      profile: MOCK_PROFILE,
      orgId: MOCK_ORG_ID,
      orgRole: overrides.orgRole ?? "owner",
      supabase: overrides.supabase ?? createMockSupabase(),
    },
  };
}

export function createMockAuthFailure(status: 401 | 403, message: string) {
  const { NextResponse } = require("next/server");
  return {
    success: false as const,
    response: NextResponse.json({ error: message }, { status }),
  };
}
