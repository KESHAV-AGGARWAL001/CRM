import { describe, it, expect } from "vitest";
import { createAgentSchema, updateAgentSchema } from "../agent";

const validAgent = {
  full_name: "Rahul Sharma",
  email: "rahul@example.com",
  phone: "+919876543210",
  password: "secret123",
};

describe("createAgentSchema", () => {
  it("accepts valid agent data", () => {
    const result = createAgentSchema.safeParse(validAgent);
    expect(result.success).toBe(true);
  });

  it("accepts full data with all optional fields", () => {
    const result = createAgentSchema.safeParse({
      ...validAgent,
      areas_covered: ["Andheri", "Bandra"],
      specializations: ["residential", "commercial"],
      max_active_leads: 100,
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing full_name", () => {
    const result = createAgentSchema.safeParse({ ...validAgent, full_name: "" });
    expect(result.success).toBe(false);
  });

  it("enforces full_name max length 200", () => {
    const result = createAgentSchema.safeParse({ ...validAgent, full_name: "a".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = createAgentSchema.safeParse({ ...validAgent, email: "not-email" });
    expect(result.success).toBe(false);
  });

  it("rejects missing phone", () => {
    const result = createAgentSchema.safeParse({ ...validAgent, phone: "" });
    expect(result.success).toBe(false);
  });

  it("enforces phone max length 20", () => {
    const result = createAgentSchema.safeParse({ ...validAgent, phone: "1".repeat(21) });
    expect(result.success).toBe(false);
  });

  it("rejects password shorter than 6 characters", () => {
    const result = createAgentSchema.safeParse({ ...validAgent, password: "abc" });
    expect(result.success).toBe(false);
  });

  it("defaults arrays to empty", () => {
    const result = createAgentSchema.safeParse(validAgent);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.areas_covered).toEqual([]);
      expect(result.data.specializations).toEqual([]);
    }
  });

  it("defaults max_active_leads to 50", () => {
    const result = createAgentSchema.safeParse(validAgent);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.max_active_leads).toBe(50);
    }
  });

  it("coerces max_active_leads from string", () => {
    const result = createAgentSchema.safeParse({ ...validAgent, max_active_leads: "75" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.max_active_leads).toBe(75);
    }
  });

  it("rejects max_active_leads below 1", () => {
    const result = createAgentSchema.safeParse({ ...validAgent, max_active_leads: 0 });
    expect(result.success).toBe(false);
  });

  it("rejects max_active_leads above 500", () => {
    const result = createAgentSchema.safeParse({ ...validAgent, max_active_leads: 501 });
    expect(result.success).toBe(false);
  });
});

describe("updateAgentSchema", () => {
  it("accepts empty object (all fields optional)", () => {
    const result = updateAgentSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("accepts boolean is_available", () => {
    const result = updateAgentSchema.safeParse({ is_available: false });
    expect(result.success).toBe(true);
  });

  it("accepts boolean is_active", () => {
    const result = updateAgentSchema.safeParse({ is_active: true });
    expect(result.success).toBe(true);
  });

  it("rejects invalid is_available type", () => {
    const result = updateAgentSchema.safeParse({ is_available: "yes" });
    expect(result.success).toBe(false);
  });

  it("accepts partial updates", () => {
    const result = updateAgentSchema.safeParse({
      full_name: "Updated Name",
      areas_covered: ["Powai"],
    });
    expect(result.success).toBe(true);
  });
});
