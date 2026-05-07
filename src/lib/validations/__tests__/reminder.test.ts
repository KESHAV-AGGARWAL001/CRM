import { describe, it, expect } from "vitest";
import { createReminderSchema, updateReminderSchema } from "../reminder";

const validReminder = {
  lead_id: "11111111-1111-1111-1111-111111111111",
  reminder_date: "2026-05-10T10:00:00Z",
  reminder_type: "follow_up" as const,
};

describe("createReminderSchema", () => {
  it("accepts valid reminder data", () => {
    const result = createReminderSchema.safeParse(validReminder);
    expect(result.success).toBe(true);
  });

  it("accepts optional message", () => {
    const result = createReminderSchema.safeParse({
      ...validReminder,
      message: "Call back about 2 BHK apartment",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid lead_id UUID", () => {
    const result = createReminderSchema.safeParse({ ...validReminder, lead_id: "bad" });
    expect(result.success).toBe(false);
  });

  it("rejects empty reminder_date", () => {
    const result = createReminderSchema.safeParse({ ...validReminder, reminder_date: "" });
    expect(result.success).toBe(false);
  });

  it("accepts all valid reminder_type values", () => {
    const types = ["call", "meeting", "follow_up", "site_visit", "other"];
    for (const reminder_type of types) {
      const result = createReminderSchema.safeParse({ ...validReminder, reminder_type });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid reminder_type", () => {
    const result = createReminderSchema.safeParse({ ...validReminder, reminder_type: "deadline" });
    expect(result.success).toBe(false);
  });

  it("enforces message max length 500", () => {
    const result = createReminderSchema.safeParse({
      ...validReminder,
      message: "a".repeat(501),
    });
    expect(result.success).toBe(false);
  });
});

describe("updateReminderSchema", () => {
  it("accepts empty object (all fields optional)", () => {
    const result = updateReminderSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("accepts is_completed boolean", () => {
    const result = updateReminderSchema.safeParse({ is_completed: true });
    expect(result.success).toBe(true);
  });

  it("rejects invalid is_completed type", () => {
    const result = updateReminderSchema.safeParse({ is_completed: "yes" });
    expect(result.success).toBe(false);
  });

  it("accepts title and description updates", () => {
    const result = updateReminderSchema.safeParse({
      title: "Updated reminder",
      description: "New description",
    });
    expect(result.success).toBe(true);
  });

  it("enforces title max length 200", () => {
    const result = updateReminderSchema.safeParse({ title: "a".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("enforces description max length 500", () => {
    const result = updateReminderSchema.safeParse({ description: "a".repeat(501) });
    expect(result.success).toBe(false);
  });

  it("accepts optional reminder_type", () => {
    const result = updateReminderSchema.safeParse({ reminder_type: "site_visit" });
    expect(result.success).toBe(true);
  });
});
