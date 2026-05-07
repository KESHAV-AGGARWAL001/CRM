import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "../route";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { checkPlanLimit } from "@/lib/helpers/plan-limits";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  MOCK_LEAD,
  MOCK_ORG_ID,
  MOCK_USER,
  createMockSupabase,
  createMockAuthResult,
  createMockAuthFailure,
} from "@/test/fixtures";

vi.mock("@/lib/helpers/plan-limits", () => ({
  checkPlanLimit: vi.fn(),
}));

function createRequest(url: string, init?: RequestInit) {
  return new Request(url, init) as unknown as Parameters<typeof GET>[0];
}

describe("GET /api/leads", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthFailure(401, "Unauthorized")
    );

    const req = createRequest("http://localhost/api/leads");
    const res = await GET(req);
    expect(res.status).toBe(401);
  });

  it("returns paginated leads for org", async () => {
    const mockSupabase = createMockSupabase({
      data: [MOCK_LEAD],
      count: 1,
    });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/leads?page=1&limit=20");
    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.leads).toEqual([MOCK_LEAD]);
    expect(json.total).toBe(1);
    expect(json.page).toBe(1);
  });

  it("passes stage filter to query", async () => {
    const mockSupabase = createMockSupabase({ data: [], count: 0 });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/leads?stage=new");
    await GET(req);

    expect(mockSupabase.eq).toHaveBeenCalledWith("stage", "new");
  });

  it("passes source filter to query", async () => {
    const mockSupabase = createMockSupabase({ data: [], count: 0 });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/leads?source=referral");
    await GET(req);

    expect(mockSupabase.eq).toHaveBeenCalledWith("source", "referral");
  });

  it("passes agent_id filter to query", async () => {
    const mockSupabase = createMockSupabase({ data: [], count: 0 });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/leads?agent_id=some-id");
    await GET(req);

    expect(mockSupabase.eq).toHaveBeenCalledWith("assigned_agent_id", "some-id");
  });

  it("applies search filter with sanitization", async () => {
    const mockSupabase = createMockSupabase({ data: [], count: 0 });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/leads?search=amit");
    await GET(req);

    expect(mockSupabase.or).toHaveBeenCalled();
  });

  it("returns 500 on database error", async () => {
    const mockSupabase = createMockSupabase({
      data: null,
      error: { message: "DB connection failed" },
    });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/leads");
    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.error).toBe("DB connection failed");
  });
});

describe("POST /api/leads", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthFailure(401, "Unauthorized")
    );

    const req = createRequest("http://localhost/api/leads", {
      method: "POST",
      body: JSON.stringify({}),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 403 when plan limit reached", async () => {
    const mockSupabase = createMockSupabase();
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );
    vi.mocked(checkPlanLimit).mockResolvedValue({
      allowed: false,
      current: 100,
      limit: 100,
      resource: "leads",
    });

    const req = createRequest("http://localhost/api/leads", {
      method: "POST",
      body: JSON.stringify({
        name: "Test",
        phone: "+919999999999",
        source: "website",
        property_type: "buy",
      }),
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(403);
    expect(json.error).toBe("Plan limit reached");
  });

  it("returns 400 on invalid data", async () => {
    const mockSupabase = createMockSupabase();
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );
    vi.mocked(checkPlanLimit).mockResolvedValue({
      allowed: true,
      current: 5,
      limit: 100,
      resource: "leads",
    });

    const req = createRequest("http://localhost/api/leads", {
      method: "POST",
      body: JSON.stringify({ name: "" }),
    });
    const res = await POST(req);

    expect(res.status).toBe(400);
  });

  it("creates lead with valid data and returns 201", async () => {
    const mockSupabase = createMockSupabase({ data: MOCK_LEAD });
    const mockAdminClient = createMockSupabase();
    mockAdminClient.rpc = vi.fn().mockResolvedValue({ data: null, error: null });

    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );
    vi.mocked(checkPlanLimit).mockResolvedValue({
      allowed: true,
      current: 5,
      limit: 100,
      resource: "leads",
    });
    vi.mocked(createAdminClient).mockReturnValue(mockAdminClient as any);

    const req = createRequest("http://localhost/api/leads", {
      method: "POST",
      body: JSON.stringify({
        name: "Amit Patel",
        phone: "+919123456789",
        source: "website",
        property_type: "buy",
      }),
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(201);
    expect(json.lead).toBeDefined();
  });

  it("sets organization_id and created_by from auth context", async () => {
    const mockSupabase = createMockSupabase({ data: MOCK_LEAD });
    const mockAdminClient = createMockSupabase();
    mockAdminClient.rpc = vi.fn().mockResolvedValue({ data: null, error: null });

    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );
    vi.mocked(checkPlanLimit).mockResolvedValue({
      allowed: true,
      current: 5,
      limit: 100,
      resource: "leads",
    });
    vi.mocked(createAdminClient).mockReturnValue(mockAdminClient as any);

    const req = createRequest("http://localhost/api/leads", {
      method: "POST",
      body: JSON.stringify({
        name: "Amit Patel",
        phone: "+919123456789",
        source: "website",
        property_type: "buy",
      }),
    });
    await POST(req);

    expect(mockSupabase.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        organization_id: MOCK_ORG_ID,
        created_by: MOCK_USER.id,
      })
    );
  });

  it("calls round-robin assignment when no agent specified", async () => {
    const mockSupabase = createMockSupabase({ data: { ...MOCK_LEAD, id: "new-lead-id" } });
    const mockAdminClient = createMockSupabase();
    mockAdminClient.rpc = vi.fn().mockResolvedValue({ data: "assigned-agent-id", error: null });

    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );
    vi.mocked(checkPlanLimit).mockResolvedValue({
      allowed: true,
      current: 5,
      limit: 100,
      resource: "leads",
    });
    vi.mocked(createAdminClient).mockReturnValue(mockAdminClient as any);

    const req = createRequest("http://localhost/api/leads", {
      method: "POST",
      body: JSON.stringify({
        name: "Test Lead",
        phone: "+919123456789",
        source: "website",
        property_type: "buy",
      }),
    });
    await POST(req);

    expect(mockAdminClient.rpc).toHaveBeenCalledWith("assign_lead_round_robin", {
      p_lead_id: expect.any(String),
    });
  });

  it("skips round-robin when agent_id is provided", async () => {
    const mockSupabase = createMockSupabase({ data: MOCK_LEAD });
    const mockAdminClient = createMockSupabase();

    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );
    vi.mocked(checkPlanLimit).mockResolvedValue({
      allowed: true,
      current: 5,
      limit: 100,
      resource: "leads",
    });
    vi.mocked(createAdminClient).mockReturnValue(mockAdminClient as any);

    const req = createRequest("http://localhost/api/leads", {
      method: "POST",
      body: JSON.stringify({
        name: "Test Lead",
        phone: "+919123456789",
        source: "website",
        property_type: "buy",
        assigned_agent_id: "11111111-1111-1111-1111-111111111111",
      }),
    });
    await POST(req);

    expect(mockAdminClient.rpc).not.toHaveBeenCalled();
  });

  it("returns 500 on insert error", async () => {
    const mockSupabase = createMockSupabase({
      data: null,
      error: { message: "Insert failed" },
    });

    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );
    vi.mocked(checkPlanLimit).mockResolvedValue({
      allowed: true,
      current: 5,
      limit: 100,
      resource: "leads",
    });

    const req = createRequest("http://localhost/api/leads", {
      method: "POST",
      body: JSON.stringify({
        name: "Amit Patel",
        phone: "+919123456789",
        source: "website",
        property_type: "buy",
      }),
    });
    const res = await POST(req);

    expect(res.status).toBe(500);
  });
});
