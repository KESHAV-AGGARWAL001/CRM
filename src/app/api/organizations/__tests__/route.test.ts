import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "../route";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  MOCK_USER,
  MOCK_ORG,
  MOCK_ORG_ID,
  MOCK_MEMBERSHIP,
  createMockSupabase,
} from "@/test/fixtures";

vi.mock("@/lib/helpers/org", () => ({
  getUserOrganizations: vi.fn(),
}));

import { getUserOrganizations } from "@/lib/helpers/org";

describe("GET /api/organizations", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns user organizations", async () => {
    const mockSupabase = createMockSupabase();
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const orgs = [
      { organization_id: MOCK_ORG_ID, role: "owner", organizations: MOCK_ORG },
    ];
    vi.mocked(getUserOrganizations).mockResolvedValue(orgs);

    const res = await GET();
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json).toEqual(orgs);
  });

  it("returns empty array when user has no orgs", async () => {
    const mockSupabase = createMockSupabase();
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);
    vi.mocked(getUserOrganizations).mockResolvedValue([]);

    const res = await GET();
    const json = await res.json();

    expect(json).toEqual([]);
  });
});

describe("POST /api/organizations", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function createRequest(body: Record<string, unknown>) {
    return new Request("http://localhost/api/organizations", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  it("returns 401 when user is not authenticated", async () => {
    const mockSupabase = createMockSupabase();
    mockSupabase.auth.getUser = vi.fn().mockResolvedValue({
      data: { user: null },
      error: null,
    });
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const res = await POST(createRequest({ name: "Test", slug: "test" }));
    const json = await res.json();

    expect(res.status).toBe(401);
    expect(json.error).toBe("Unauthorized");
  });

  it("returns 400 when name or slug missing", async () => {
    const mockSupabase = createMockSupabase();
    mockSupabase.auth.getUser = vi.fn().mockResolvedValue({
      data: { user: MOCK_USER },
      error: null,
    });
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const res = await POST(createRequest({ name: "Test" }));
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error).toBe("Name and slug are required");
  });

  it("returns 409 when slug is already taken", async () => {
    const mockSupabase = createMockSupabase();
    mockSupabase.auth.getUser = vi.fn().mockResolvedValue({
      data: { user: MOCK_USER },
      error: null,
    });
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const mockAdmin = createMockSupabase();
    // maybeSingle returns existing org
    mockAdmin.maybeSingle = vi.fn().mockResolvedValue({
      data: { id: "existing-org" },
      error: null,
    });
    vi.mocked(createAdminClient).mockReturnValue(mockAdmin as any);

    const res = await POST(createRequest({ name: "Test", slug: "taken-slug" }));
    const json = await res.json();

    expect(res.status).toBe(409);
    expect(json.error).toBe("This slug is already taken");
  });

  it("creates org with membership and subscription and returns 201", async () => {
    const mockSupabase = createMockSupabase();
    mockSupabase.auth.getUser = vi.fn().mockResolvedValue({
      data: { user: MOCK_USER },
      error: null,
    });
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const mockAdmin = createMockSupabase({ data: MOCK_ORG });
    // maybeSingle returns null (slug available)
    mockAdmin.maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    // single for org creation returns the org, then for plan lookup returns plan
    let singleCallCount = 0;
    mockAdmin.single = vi.fn().mockImplementation(() => {
      singleCallCount++;
      if (singleCallCount === 1) {
        return Promise.resolve({ data: MOCK_ORG, error: null });
      }
      if (singleCallCount === 2) {
        return Promise.resolve({ data: { id: "plan-free-id" }, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    });
    vi.mocked(createAdminClient).mockReturnValue(mockAdmin as any);

    const res = await POST(createRequest({ name: "Kumar Properties", slug: "kumar-properties" }));
    const json = await res.json();

    expect(res.status).toBe(201);
    expect(json.id).toBe(MOCK_ORG_ID);
  });

  it("sets owner role on membership", async () => {
    const mockSupabase = createMockSupabase();
    mockSupabase.auth.getUser = vi.fn().mockResolvedValue({
      data: { user: MOCK_USER },
      error: null,
    });
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const mockAdmin = createMockSupabase({ data: MOCK_ORG });
    mockAdmin.maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    mockAdmin.single = vi.fn().mockResolvedValue({ data: MOCK_ORG, error: null });

    // Track insert calls
    const insertCalls: unknown[] = [];
    mockAdmin.insert = vi.fn().mockImplementation((data: unknown) => {
      insertCalls.push(data);
      return mockAdmin;
    });

    vi.mocked(createAdminClient).mockReturnValue(mockAdmin as any);

    await POST(createRequest({ name: "Test Org", slug: "test-org" }));

    const memberInsert = insertCalls.find(
      (call: any) => call.role === "owner"
    );
    expect(memberInsert).toBeDefined();
  });

  it("returns 500 when org creation fails", async () => {
    const mockSupabase = createMockSupabase();
    mockSupabase.auth.getUser = vi.fn().mockResolvedValue({
      data: { user: MOCK_USER },
      error: null,
    });
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const mockAdmin = createMockSupabase();
    mockAdmin.maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    mockAdmin.single = vi.fn().mockResolvedValue({
      data: null,
      error: { message: "Creation failed" },
    });
    vi.mocked(createAdminClient).mockReturnValue(mockAdmin as any);

    const res = await POST(createRequest({ name: "Test", slug: "test" }));
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.error).toBe("Creation failed");
  });
});
