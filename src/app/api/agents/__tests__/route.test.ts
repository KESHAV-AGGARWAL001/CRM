import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "../route";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { checkPlanLimit } from "@/lib/helpers/plan-limits";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  MOCK_AGENT,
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
  return new Request(url, init) as unknown as Parameters<typeof POST>[0];
}

describe("GET /api/agents", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthFailure(401, "Unauthorized")
    );

    const res = await GET();
    expect(res.status).toBe(401);
  });

  it("returns agents for org", async () => {
    const mockSupabase = createMockSupabase({ data: [MOCK_AGENT] });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const res = await GET();
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.agents).toEqual([MOCK_AGENT]);
  });

  it("returns 500 on database error", async () => {
    const mockSupabase = createMockSupabase({
      data: null,
      error: { message: "DB error" },
    });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const res = await GET();
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.error).toBe("DB error");
  });

  it("scopes query to organization_id", async () => {
    const mockSupabase = createMockSupabase({ data: [] });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    await GET();

    expect(mockSupabase.eq).toHaveBeenCalledWith("organization_id", MOCK_ORG_ID);
  });
});

describe("POST /api/agents", () => {
  const validAgentBody = {
    full_name: "New Agent",
    email: "newagent@example.com",
    phone: "+919111222333",
    password: "secret123",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthFailure(401, "Unauthorized")
    );

    const req = createRequest("http://localhost/api/agents", {
      method: "POST",
      body: JSON.stringify(validAgentBody),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 403 for non-owner/admin role", async () => {
    const mockSupabase = createMockSupabase();
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ orgRole: "agent", supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/agents", {
      method: "POST",
      body: JSON.stringify(validAgentBody),
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(403);
    expect(json.error).toBe("Forbidden");
  });

  it("returns 403 when plan limit reached", async () => {
    const mockSupabase = createMockSupabase();
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );
    vi.mocked(checkPlanLimit).mockResolvedValue({
      allowed: false,
      current: 3,
      limit: 3,
      resource: "agents",
    });

    const req = createRequest("http://localhost/api/agents", {
      method: "POST",
      body: JSON.stringify(validAgentBody),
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
      current: 1,
      limit: 3,
      resource: "agents",
    });

    const req = createRequest("http://localhost/api/agents", {
      method: "POST",
      body: JSON.stringify({ full_name: "", email: "bad" }),
    });
    const res = await POST(req);

    expect(res.status).toBe(400);
  });

  it("creates agent with valid data and returns 201", async () => {
    const mockSupabase = createMockSupabase();
    const mockAdminClient = createMockSupabase({ data: MOCK_AGENT });
    mockAdminClient.auth = {
      ...mockAdminClient.auth,
      admin: {
        createUser: vi.fn().mockResolvedValue({
          data: { user: { id: "new-user-id" } },
          error: null,
        }),
      },
    };

    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );
    vi.mocked(checkPlanLimit).mockResolvedValue({
      allowed: true,
      current: 1,
      limit: 3,
      resource: "agents",
    });
    vi.mocked(createAdminClient).mockReturnValue(mockAdminClient as any);

    const req = createRequest("http://localhost/api/agents", {
      method: "POST",
      body: JSON.stringify(validAgentBody),
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(201);
    expect(json.agent).toBeDefined();
  });

  it("passes organization_id in user_metadata when creating auth user", async () => {
    const mockSupabase = createMockSupabase();
    const mockAdminClient = createMockSupabase({ data: MOCK_AGENT });
    const createUserMock = vi.fn().mockResolvedValue({
      data: { user: { id: "new-user-id" } },
      error: null,
    });
    mockAdminClient.auth = {
      ...mockAdminClient.auth,
      admin: { createUser: createUserMock },
    };

    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );
    vi.mocked(checkPlanLimit).mockResolvedValue({
      allowed: true,
      current: 1,
      limit: 3,
      resource: "agents",
    });
    vi.mocked(createAdminClient).mockReturnValue(mockAdminClient as any);

    const req = createRequest("http://localhost/api/agents", {
      method: "POST",
      body: JSON.stringify(validAgentBody),
    });
    await POST(req);

    expect(createUserMock).toHaveBeenCalledWith(
      expect.objectContaining({
        user_metadata: expect.objectContaining({
          organization_id: MOCK_ORG_ID,
          role: "agent",
        }),
      })
    );
  });

  it("returns 500 when auth user creation fails", async () => {
    const mockSupabase = createMockSupabase();
    const mockAdminClient = createMockSupabase();
    mockAdminClient.auth = {
      ...mockAdminClient.auth,
      admin: {
        createUser: vi.fn().mockResolvedValue({
          data: { user: null },
          error: { message: "Email already taken" },
        }),
      },
    };

    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );
    vi.mocked(checkPlanLimit).mockResolvedValue({
      allowed: true,
      current: 1,
      limit: 3,
      resource: "agents",
    });
    vi.mocked(createAdminClient).mockReturnValue(mockAdminClient as any);

    const req = createRequest("http://localhost/api/agents", {
      method: "POST",
      body: JSON.stringify(validAgentBody),
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.error).toBe("Email already taken");
  });

  it("creates org membership with agent role", async () => {
    const mockSupabase = createMockSupabase();
    const mockAdminClient = createMockSupabase({ data: MOCK_AGENT });
    mockAdminClient.auth = {
      ...mockAdminClient.auth,
      admin: {
        createUser: vi.fn().mockResolvedValue({
          data: { user: { id: "new-user-id" } },
          error: null,
        }),
      },
    };

    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );
    vi.mocked(checkPlanLimit).mockResolvedValue({
      allowed: true,
      current: 1,
      limit: 3,
      resource: "agents",
    });
    vi.mocked(createAdminClient).mockReturnValue(mockAdminClient as any);

    const req = createRequest("http://localhost/api/agents", {
      method: "POST",
      body: JSON.stringify(validAgentBody),
    });
    await POST(req);

    expect(mockAdminClient.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        role: "agent",
        organization_id: MOCK_ORG_ID,
      })
    );
  });
});
