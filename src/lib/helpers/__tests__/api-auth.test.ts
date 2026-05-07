import { describe, it, expect, vi, beforeEach } from "vitest";
import { authenticateAndGetOrg } from "../api-auth";
import { createClient } from "@/lib/supabase/server";
import { MOCK_USER, MOCK_PROFILE, MOCK_MEMBERSHIP, MOCK_ORG_ID } from "@/test/fixtures";

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(),
}));

function buildMockSupabase(overrides: {
  user?: typeof MOCK_USER | null;
  profile?: typeof MOCK_PROFILE | null;
  membership?: typeof MOCK_MEMBERSHIP | null;
}) {
  const chain: Record<string, unknown> = {};
  const methods = ["from", "select", "eq", "limit", "single", "order"];
  for (const m of methods) {
    chain[m] = vi.fn().mockReturnValue(chain);
  }

  let fromCallIndex = 0;
  chain.from = vi.fn().mockImplementation(() => {
    fromCallIndex++;
    return chain;
  });

  chain.single = vi.fn().mockImplementation(() => {
    if (fromCallIndex === 1) {
      return Promise.resolve({ data: overrides.profile ?? null, error: null });
    }
    if (fromCallIndex === 2) {
      return Promise.resolve({ data: overrides.membership ?? null, error: null });
    }
    return Promise.resolve({ data: null, error: null });
  });

  chain.auth = {
    getUser: vi.fn().mockResolvedValue({
      data: { user: overrides.user ?? null },
      error: null,
    }),
  };

  return chain;
}

describe("authenticateAndGetOrg", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when no user is authenticated", async () => {
    const mockSupabase = buildMockSupabase({ user: null });
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const result = await authenticateAndGetOrg();
    expect(result.success).toBe(false);
    if (!result.success) {
      const json = await result.response.json();
      expect(json.error).toBe("Unauthorized");
    }
  });

  it("returns 401 when profile is not found", async () => {
    const mockSupabase = buildMockSupabase({ user: MOCK_USER, profile: null });
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const result = await authenticateAndGetOrg();
    expect(result.success).toBe(false);
    if (!result.success) {
      const json = await result.response.json();
      expect(json.error).toBe("Profile not found");
    }
  });

  it("returns 403 when no organization membership exists", async () => {
    const mockSupabase = buildMockSupabase({
      user: MOCK_USER,
      profile: MOCK_PROFILE,
      membership: null,
    });
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const result = await authenticateAndGetOrg();
    expect(result.success).toBe(false);
    if (!result.success) {
      const json = await result.response.json();
      expect(json.error).toBe("No organization membership");
    }
  });

  it("returns success with correct data when fully authenticated", async () => {
    const mockSupabase = buildMockSupabase({
      user: MOCK_USER,
      profile: MOCK_PROFILE,
      membership: MOCK_MEMBERSHIP,
    });
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const result = await authenticateAndGetOrg();
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.orgId).toBe(MOCK_ORG_ID);
      expect(result.data.orgRole).toBe("owner");
      expect(result.data.user.id).toBe(MOCK_USER.id);
      expect(result.data.profile.full_name).toBe(MOCK_PROFILE.full_name);
    }
  });

  it("bypasses membership check for super_admin", async () => {
    const superProfile = { ...MOCK_PROFILE, role: "super_admin" as const };
    const mockSupabase = buildMockSupabase({
      user: MOCK_USER,
      profile: superProfile,
      membership: null,
    });
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const result = await authenticateAndGetOrg();
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.orgRole).toBe("owner");
    }
  });

  it("returns agent role from membership", async () => {
    const agentMembership = { ...MOCK_MEMBERSHIP, role: "agent" };
    const mockSupabase = buildMockSupabase({
      user: MOCK_USER,
      profile: MOCK_PROFILE,
      membership: agentMembership,
    });
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const result = await authenticateAndGetOrg();
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.orgRole).toBe("agent");
    }
  });

  it("includes supabase client in result data", async () => {
    const mockSupabase = buildMockSupabase({
      user: MOCK_USER,
      profile: MOCK_PROFILE,
      membership: MOCK_MEMBERSHIP,
    });
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    const result = await authenticateAndGetOrg();
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.supabase).toBeDefined();
    }
  });
});
