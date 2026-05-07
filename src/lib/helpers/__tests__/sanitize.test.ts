import { describe, it, expect } from "vitest";
import { sanitizeSearchInput } from "../sanitize";

describe("sanitizeSearchInput", () => {
  it("returns normal text unchanged", () => {
    expect(sanitizeSearchInput("hello world")).toBe("hello world");
  });

  it("escapes SQL wildcard %", () => {
    expect(sanitizeSearchInput("100%")).toBe("100\\%");
  });

  it("escapes SQL wildcard _", () => {
    expect(sanitizeSearchInput("test_value")).toBe("test\\_value");
  });

  it("escapes backslash", () => {
    expect(sanitizeSearchInput("path\\to")).toBe("path\\\\to");
  });

  it("strips dangerous characters: period, comma, parens, quotes, backtick, semicolon", () => {
    expect(sanitizeSearchInput('a.b,c(d)e"f\'g`h;i')).toBe("abcdefghi");
  });

  it("trims whitespace", () => {
    expect(sanitizeSearchInput("  hello  ")).toBe("hello");
  });

  it("truncates to 200 characters", () => {
    const longInput = "a".repeat(300);
    expect(sanitizeSearchInput(longInput).length).toBe(200);
  });

  it("handles empty string", () => {
    expect(sanitizeSearchInput("")).toBe("");
  });

  it("handles mixed dangerous and safe characters", () => {
    expect(sanitizeSearchInput("O'Brien; DROP TABLE--")).toBe("OBrien DROP TABLE--");
  });

  it("handles SQL injection attempt in LIKE context", () => {
    const injection = "test%'); DELETE FROM leads;--";
    const result = sanitizeSearchInput(injection);
    expect(result).not.toContain(";");
    expect(result).not.toContain("'");
    expect(result).not.toContain(")");
    expect(result).toContain("\\%");
  });
});
