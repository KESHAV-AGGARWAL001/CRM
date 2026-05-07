import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "../route";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import {
  MOCK_COMMISSION,
  MOCK_ORG_ID,
  MOCK_USER,
  MOCK_AGENT_ID,
  createMockSupabase,
  createMockAuthResult,
  createMockAuthFailure,
} from "@/test/fixtures";

function createRequest(url: string, init?: RequestInit) {
  return new Request(url, init) as unknown as Parameters<typeof GET>[0];
}

describe("GET /api/commissions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthFailure(401, "Unauthorized")
    );

    const req = createRequest("http://localhost/api/commissions");
    const res = await GET(req);
    expect(res.status).toBe(401);
  });

  it("returns commissions with summary for org", async () => {
    const commissions = [
      { ...MOCK_COMMISSION, deal_value: 10000000, commission_amount: 200000, status: "pending" },
      { ...MOCK_COMMISSION, id: "com-2", deal_value: 5000000, commission_amount: 100000, status: "paid" },
    ];
    const mockSupabase = createMockSupabase({ data: commissions });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/commissions");
    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.commissions).toHaveLength(2);
    expect(json.summary).toBeDefined();
    expect(json.summary.total_deals).toBe(2);
    expect(json.summary.total_deal_value).toBe(15000000);
    expect(json.summary.total_commission).toBe(300000);
    expect(json.summary.paid_commission).toBe(100000);
    expect(json.summary.pending_commission).toBe(200000);
  });

  it("restricts agent to their own commissions", async () => {
    const agentSupabase = createMockSupabase({ data: [] });

    // The agent lookup returns the agent's ID via single()
    const agentLookupResult = { data: { id: MOCK_AGENT_ID }, error: null };
    let singleCallCount = 0;
    agentSupabase.single = vi.fn().mockImplementation(() => {
      singleCallCount++;
      if (singleCallCount === 1) {
        return Promise.resolve(agentLookupResult);
      }
      return Promise.resolve({ data: [], error: null });
    });

    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ orgRole: "agent", supabase: agentSupabase })
    );

    const req = createRequest("http://localhost/api/commissions");
    await GET(req);

    expect(agentSupabase.eq).toHaveBeenCalledWith("organization_id", MOCK_ORG_ID);
  });

  it("filters by status", async () => {
    const mockSupabase = createMockSupabase({ data: [] });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/commissions?status=paid");
    await GET(req);

    expect(mockSupabase.eq).toHaveBeenCalledWith("status", "paid");
  });

  it("returns 500 on database error", async () => {
    const mockSupabase = createMockSupabase({
      data: null,
      error: { message: "Query failed" },
    });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/commissions");
    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.error).toBe("Query failed");
  });
});

describe("POST /api/commissions", () => {
  const validCommissionBody = {
    lead_id: "11111111-1111-1111-1111-111111111111",
    agent_id: "22222222-2222-2222-2222-222222222222",
    deal_value: 10000000,
    commission_rate: 2,
    commission_amount: 200000,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthFailure(401, "Unauthorized")
    );

    const req = createRequest("http://localhost/api/commissions", {
      method: "POST",
      body: JSON.stringify(validCommissionBody),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 403 for agent role", async () => {
    const mockSupabase = createMockSupabase();
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ orgRole: "agent", supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/commissions", {
      method: "POST",
      body: JSON.stringify(validCommissionBody),
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(403);
    expect(json.error).toBe("Only admins can create commissions");
  });

  it("creates commission with valid data and returns 201", async () => {
    const mockSupabase = createMockSupabase({ data: MOCK_COMMISSION });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/commissions", {
      method: "POST",
      body: JSON.stringify(validCommissionBody),
    });
    const res = await POST(req);

    expect(res.status).toBe(201);
  });

  it("returns 400 on invalid data", async () => {
    const mockSupabase = createMockSupabase();
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/commissions", {
      method: "POST",
      body: JSON.stringify({
        lead_id: "not-uuid",
        agent_id: "not-uuid",
        deal_value: -1,
        commission_rate: 200,
        commission_amount: -100,
      }),
    });
    const res = await POST(req);

    expect(res.status).toBe(400);
  });

  it("sets created_by and organization_id from auth context", async () => {
    const mockSupabase = createMockSupabase({ data: MOCK_COMMISSION });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/commissions", {
      method: "POST",
      body: JSON.stringify(validCommissionBody),
    });
    await POST(req);

    expect(mockSupabase.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        created_by: MOCK_USER.id,
        organization_id: MOCK_ORG_ID,
      })
    );
  });

  it("returns 500 on insert error", async () => {
    const mockSupabase = createMockSupabase({
      data: null,
      error: { message: "Insert failed" },
    });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/commissions", {
      method: "POST",
      body: JSON.stringify(validCommissionBody),
    });
    const res = await POST(req);

    expect(res.status).toBe(500);
  });
});
