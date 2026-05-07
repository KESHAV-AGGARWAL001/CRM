import { describe, it, expect } from "vitest";
import { createLeadSchema, updateLeadSchema } from "../lead";

const validLead = {
  name: "Amit Patel",
  phone: "+919123456789",
  source: "website" as const,
  property_type: "buy" as const,
};

describe("createLeadSchema", () => {
  it("accepts valid lead data", () => {
    const result = createLeadSchema.safeParse(validLead);
    expect(result.success).toBe(true);
  });

  it("accepts full lead data with all optional fields", () => {
    const result = createLeadSchema.safeParse({
      ...validLead,
      email: "amit@example.com",
      budget_min: 5000000,
      budget_max: 10000000,
      preferred_location: "Andheri",
      property_interest: "2 BHK near station",
      notes: "Premium client",
      assigned_agent_id: "11111111-1111-1111-1111-111111111111",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing name", () => {
    const result = createLeadSchema.safeParse({ ...validLead, name: "" });
    expect(result.success).toBe(false);
  });

  it("rejects missing phone", () => {
    const result = createLeadSchema.safeParse({ ...validLead, phone: "" });
    expect(result.success).toBe(false);
  });

  it("rejects invalid source enum", () => {
    const result = createLeadSchema.safeParse({ ...validLead, source: "invalid" });
    expect(result.success).toBe(false);
  });

  it("accepts all valid source values", () => {
    const sources = ["referral", "website", "walk-in", "social_media", "property_portal", "newspaper", "other"];
    for (const source of sources) {
      const result = createLeadSchema.safeParse({ ...validLead, source });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid property_type enum", () => {
    const result = createLeadSchema.safeParse({ ...validLead, property_type: "sell" });
    expect(result.success).toBe(false);
  });

  it("accepts valid email", () => {
    const result = createLeadSchema.safeParse({ ...validLead, email: "test@example.com" });
    expect(result.success).toBe(true);
  });

  it("rejects invalid email format", () => {
    const result = createLeadSchema.safeParse({ ...validLead, email: "not-an-email" });
    expect(result.success).toBe(false);
  });

  it("accepts empty string email", () => {
    const result = createLeadSchema.safeParse({ ...validLead, email: "" });
    expect(result.success).toBe(true);
  });

  it("coerces string budget to number", () => {
    const result = createLeadSchema.safeParse({ ...validLead, budget_min: "5000000" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.budget_min).toBe(5000000);
    }
  });

  it("enforces name max length 200", () => {
    const result = createLeadSchema.safeParse({ ...validLead, name: "a".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("enforces notes max length 5000", () => {
    const result = createLeadSchema.safeParse({ ...validLead, notes: "a".repeat(5001) });
    expect(result.success).toBe(false);
  });

  it("rejects invalid UUID for assigned_agent_id", () => {
    const result = createLeadSchema.safeParse({ ...validLead, assigned_agent_id: "not-a-uuid" });
    expect(result.success).toBe(false);
  });
});

describe("updateLeadSchema", () => {
  it("accepts empty object (all fields optional)", () => {
    const result = updateLeadSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("accepts valid stage values", () => {
    const stages = ["new", "contacted", "site_visit_scheduled", "site_visit_done", "negotiation", "booking", "converted", "lost"];
    for (const stage of stages) {
      const result = updateLeadSchema.safeParse({ stage });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid stage", () => {
    const result = updateLeadSchema.safeParse({ stage: "invalid_stage" });
    expect(result.success).toBe(false);
  });

  it("enforces lost_reason max 1000", () => {
    const result = updateLeadSchema.safeParse({ lost_reason: "a".repeat(1001) });
    expect(result.success).toBe(false);
  });
});
