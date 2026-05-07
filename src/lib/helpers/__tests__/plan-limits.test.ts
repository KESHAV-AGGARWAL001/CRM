import { describe, it, expect, vi, beforeEach } from "vitest";
import { checkPlanLimit, formatLimit, getUsagePercentage } from "../plan-limits";
import { MOCK_ORG_ID, MOCK_PLAN_FREE, MOCK_PLAN_ENTERPRISE } from "@/test/fixtures";

function createMockSupabaseForPlanLimits(opts: {
  plan?: typeof MOCK_PLAN_FREE | null;
  count?: number;
  fileSizes?: number[];
}) {
  const chainMethods: Record<string, unknown> = {};
  const methods = ["from", "select", "eq", "single", "order", "limit", "range"];
  for (const m of methods) {
    chainMethods[m] = vi.fn().mockReturnValue(chainMethods);
  }

  let callIndex = 0;

  chainMethods.single = vi.fn().mockImplementation(() => {
    callIndex++;
    if (callIndex === 1) {
      // subscription query
      return Promise.resolve({
        data: opts.plan
          ? {
              id: "sub-1",
              organization_id: MOCK_ORG_ID,
              plan_id: opts.plan.id,
              subscription_plans: opts.plan,
            }
          : null,
        error: null,
      });
    }
    return Promise.resolve({ data: null, error: null });
  });

  // For count queries (leads, agents)
  chainMethods.select = vi.fn().mockImplementation((_sel: string, opts2?: { count?: string; head?: boolean }) => {
    if (opts2?.count === "exact") {
      // Return count result as thenable
      const countResult = { data: null, error: null, count: opts.count ?? 0 };
      const countChain: Record<string, unknown> = {};
      for (const m of methods) {
        countChain[m] = vi.fn().mockReturnValue(countChain);
      }
      countChain.then = (resolve: (val: unknown) => void) => resolve(countResult);
      return countChain;
    }

    // For storage file_size queries — return data array
    if (opts.fileSizes) {
      const docsResult = {
        data: opts.fileSizes.map((s) => ({ file_size: s })),
        error: null,
      };
      const docsChain: Record<string, unknown> = {};
      for (const m of methods) {
        docsChain[m] = vi.fn().mockReturnValue(docsChain);
      }
      docsChain.then = (resolve: (val: unknown) => void) => resolve(docsResult);
      return docsChain;
    }

    return chainMethods;
  });

  return chainMethods as unknown as Parameters<typeof checkPlanLimit>[0];
}

describe("checkPlanLimit", () => {
  it("allows leads when under limit", async () => {
    const supabase = createMockSupabaseForPlanLimits({ plan: MOCK_PLAN_FREE, count: 50 });
    const result = await checkPlanLimit(supabase, MOCK_ORG_ID, "leads");
    expect(result.allowed).toBe(true);
    expect(result.current).toBe(50);
    expect(result.limit).toBe(100);
  });

  it("blocks leads when at limit", async () => {
    const supabase = createMockSupabaseForPlanLimits({ plan: MOCK_PLAN_FREE, count: 100 });
    const result = await checkPlanLimit(supabase, MOCK_ORG_ID, "leads");
    expect(result.allowed).toBe(false);
    expect(result.current).toBe(100);
    expect(result.limit).toBe(100);
  });

  it("allows unlimited resources with -1 limit (Enterprise)", async () => {
    const supabase = createMockSupabaseForPlanLimits({ plan: MOCK_PLAN_ENTERPRISE, count: 99999 });
    const result = await checkPlanLimit(supabase, MOCK_ORG_ID, "leads");
    expect(result.allowed).toBe(true);
    expect(result.limit).toBe(-1);
  });

  it("blocks when no subscription found", async () => {
    const supabase = createMockSupabaseForPlanLimits({ plan: null });
    const result = await checkPlanLimit(supabase, MOCK_ORG_ID, "agents");
    expect(result.allowed).toBe(false);
    expect(result.current).toBe(0);
    expect(result.limit).toBe(0);
  });

  it("checks agents limit correctly", async () => {
    const supabase = createMockSupabaseForPlanLimits({ plan: MOCK_PLAN_FREE, count: 3 });
    const result = await checkPlanLimit(supabase, MOCK_ORG_ID, "agents");
    expect(result.allowed).toBe(false);
    expect(result.limit).toBe(3);
    expect(result.resource).toBe("agents");
  });

  it("respects additionalCount parameter", async () => {
    const supabase = createMockSupabaseForPlanLimits({ plan: MOCK_PLAN_FREE, count: 95 });
    const result = await checkPlanLimit(supabase, MOCK_ORG_ID, "leads", 10);
    expect(result.allowed).toBe(false); // 95 + 10 = 105 > 100
  });
});

describe("formatLimit", () => {
  it("returns 'Unlimited' for -1", () => {
    expect(formatLimit(-1)).toBe("Unlimited");
  });

  it("formats positive numbers", () => {
    const result = formatLimit(100);
    expect(result).toBeTruthy();
    expect(typeof result).toBe("string");
  });
});

describe("getUsagePercentage", () => {
  it("calculates correct percentage", () => {
    expect(getUsagePercentage(50, 100)).toBe(50);
  });

  it("returns 0 for unlimited (-1)", () => {
    expect(getUsagePercentage(500, -1)).toBe(0);
  });

  it("returns 100 when limit is 0", () => {
    expect(getUsagePercentage(5, 0)).toBe(100);
  });

  it("rounds to nearest integer", () => {
    expect(getUsagePercentage(1, 3)).toBe(33);
  });
});
