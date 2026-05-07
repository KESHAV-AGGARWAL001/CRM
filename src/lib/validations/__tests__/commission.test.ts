import { describe, it, expect } from "vitest";
import { createCommissionSchema, updateCommissionSchema } from "../commission";

const validCommission = {
  lead_id: "11111111-1111-1111-1111-111111111111",
  agent_id: "22222222-2222-2222-2222-222222222222",
  deal_value: 10000000,
  commission_rate: 2,
  commission_amount: 200000,
};

describe("createCommissionSchema", () => {
  it("accepts valid commission data", () => {
    const result = createCommissionSchema.safeParse(validCommission);
    expect(result.success).toBe(true);
  });

  it("accepts optional property_id and notes", () => {
    const result = createCommissionSchema.safeParse({
      ...validCommission,
      property_id: "33333333-3333-3333-3333-333333333333",
      notes: "First deal for this agent",
    });
    expect(result.success).toBe(true);
  });

  it("accepts null property_id", () => {
    const result = createCommissionSchema.safeParse({ ...validCommission, property_id: null });
    expect(result.success).toBe(true);
  });

  it("rejects invalid lead_id UUID", () => {
    const result = createCommissionSchema.safeParse({ ...validCommission, lead_id: "bad-uuid" });
    expect(result.success).toBe(false);
  });

  it("rejects invalid agent_id UUID", () => {
    const result = createCommissionSchema.safeParse({ ...validCommission, agent_id: "bad-uuid" });
    expect(result.success).toBe(false);
  });

  it("rejects negative deal_value", () => {
    const result = createCommissionSchema.safeParse({ ...validCommission, deal_value: -1 });
    expect(result.success).toBe(false);
  });

  it("rejects commission_rate above 100", () => {
    const result = createCommissionSchema.safeParse({ ...validCommission, commission_rate: 101 });
    expect(result.success).toBe(false);
  });

  it("rejects negative commission_rate", () => {
    const result = createCommissionSchema.safeParse({ ...validCommission, commission_rate: -5 });
    expect(result.success).toBe(false);
  });

  it("rejects negative commission_amount", () => {
    const result = createCommissionSchema.safeParse({ ...validCommission, commission_amount: -100 });
    expect(result.success).toBe(false);
  });

  it("coerces string numbers to numbers", () => {
    const result = createCommissionSchema.safeParse({
      ...validCommission,
      deal_value: "5000000",
      commission_rate: "2.5",
      commission_amount: "125000",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.deal_value).toBe(5000000);
      expect(result.data.commission_rate).toBe(2.5);
      expect(result.data.commission_amount).toBe(125000);
    }
  });
});

describe("updateCommissionSchema", () => {
  it("accepts empty object (all fields optional)", () => {
    const result = updateCommissionSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("accepts all valid status values", () => {
    const statuses = ["pending", "approved", "paid", "cancelled"];
    for (const status of statuses) {
      const result = updateCommissionSchema.safeParse({ status });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid status", () => {
    const result = updateCommissionSchema.safeParse({ status: "refunded" });
    expect(result.success).toBe(false);
  });

  it("accepts paid_date and payment_reference", () => {
    const result = updateCommissionSchema.safeParse({
      status: "paid",
      paid_date: "2026-05-01",
      payment_reference: "TXN-12345",
    });
    expect(result.success).toBe(true);
  });

  it("accepts null paid_date", () => {
    const result = updateCommissionSchema.safeParse({ paid_date: null });
    expect(result.success).toBe(true);
  });
});
