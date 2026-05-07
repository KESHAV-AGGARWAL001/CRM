import { describe, it, expect } from "vitest";
import { sendMessageSchema, createTemplateSchema } from "../message";

describe("sendMessageSchema", () => {
  it("accepts valid message data", () => {
    const result = sendMessageSchema.safeParse({
      lead_id: "11111111-1111-1111-1111-111111111111",
      channel: "whatsapp",
      content: "Hello, interested in your property?",
    });
    expect(result.success).toBe(true);
  });

  it("accepts all valid channel values", () => {
    for (const channel of ["whatsapp", "sms", "email"]) {
      const result = sendMessageSchema.safeParse({
        lead_id: "11111111-1111-1111-1111-111111111111",
        channel,
        content: "Test message",
      });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid channel", () => {
    const result = sendMessageSchema.safeParse({
      lead_id: "11111111-1111-1111-1111-111111111111",
      channel: "telegram",
      content: "Test",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid lead_id UUID", () => {
    const result = sendMessageSchema.safeParse({
      lead_id: "not-a-uuid",
      channel: "sms",
      content: "Test",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty content", () => {
    const result = sendMessageSchema.safeParse({
      lead_id: "11111111-1111-1111-1111-111111111111",
      channel: "email",
      content: "",
    });
    expect(result.success).toBe(false);
  });

  it("accepts optional template_name", () => {
    const result = sendMessageSchema.safeParse({
      lead_id: "11111111-1111-1111-1111-111111111111",
      channel: "whatsapp",
      content: "Hi {{name}}",
      template_name: "greeting",
    });
    expect(result.success).toBe(true);
  });
});

describe("createTemplateSchema", () => {
  it("accepts valid template data", () => {
    const result = createTemplateSchema.safeParse({
      name: "Welcome Message",
      channel: "whatsapp",
      content: "Hi {{name}}, welcome to BrokerHub!",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = createTemplateSchema.safeParse({
      name: "",
      channel: "sms",
      content: "Test",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty content", () => {
    const result = createTemplateSchema.safeParse({
      name: "Template",
      channel: "email",
      content: "",
    });
    expect(result.success).toBe(false);
  });

  it("defaults variables to empty array", () => {
    const result = createTemplateSchema.safeParse({
      name: "Simple",
      channel: "sms",
      content: "Hello there",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.variables).toEqual([]);
    }
  });

  it("accepts variables array", () => {
    const result = createTemplateSchema.safeParse({
      name: "Greeting",
      channel: "whatsapp",
      content: "Hi {{name}}, your property at {{location}} is ready",
      variables: ["name", "location"],
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.variables).toEqual(["name", "location"]);
    }
  });
});
