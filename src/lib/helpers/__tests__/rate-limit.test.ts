import { describe, it, expect, beforeEach, vi } from "vitest";
import { rateLimit } from "../rate-limit";

describe("rateLimit", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("allows first request with full remaining count", () => {
    const result = rateLimit("test-first", { maxRequests: 5, windowMs: 60000 });
    expect(result.success).toBe(true);
    expect(result.remaining).toBe(4);
  });

  it("decrements remaining count with each request", () => {
    const key = "test-decrement-" + Date.now();
    const r1 = rateLimit(key, { maxRequests: 5, windowMs: 60000 });
    const r2 = rateLimit(key, { maxRequests: 5, windowMs: 60000 });
    const r3 = rateLimit(key, { maxRequests: 5, windowMs: 60000 });
    expect(r1.remaining).toBe(4);
    expect(r2.remaining).toBe(3);
    expect(r3.remaining).toBe(2);
  });

  it("blocks requests exceeding maxRequests", () => {
    const key = "test-block-" + Date.now();
    for (let i = 0; i < 3; i++) {
      rateLimit(key, { maxRequests: 3, windowMs: 60000 });
    }
    const blocked = rateLimit(key, { maxRequests: 3, windowMs: 60000 });
    expect(blocked.success).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("resets after window expires", () => {
    const key = "test-reset-" + Date.now();
    for (let i = 0; i < 3; i++) {
      rateLimit(key, { maxRequests: 3, windowMs: 1000 });
    }

    // Should be blocked now
    expect(rateLimit(key, { maxRequests: 3, windowMs: 1000 }).success).toBe(false);

    // Advance past window
    vi.advanceTimersByTime(1100);

    // Should be allowed again
    const result = rateLimit(key, { maxRequests: 3, windowMs: 1000 });
    expect(result.success).toBe(true);
    expect(result.remaining).toBe(2);
  });

  it("tracks different keys independently", () => {
    const keyA = "test-indep-a-" + Date.now();
    const keyB = "test-indep-b-" + Date.now();

    for (let i = 0; i < 3; i++) {
      rateLimit(keyA, { maxRequests: 3, windowMs: 60000 });
    }

    // Key A is exhausted
    expect(rateLimit(keyA, { maxRequests: 3, windowMs: 60000 }).success).toBe(false);

    // Key B should still work
    expect(rateLimit(keyB, { maxRequests: 3, windowMs: 60000 }).success).toBe(true);
  });

  it("uses default maxRequests of 20 and windowMs of 60000", () => {
    const key = "test-defaults-" + Date.now();
    const result = rateLimit(key);
    expect(result.success).toBe(true);
    expect(result.remaining).toBe(19);
  });

  it("sets resetAt to current time plus windowMs", () => {
    const now = Date.now();
    vi.setSystemTime(now);
    const key = "test-resetAt-" + now;
    const result = rateLimit(key, { maxRequests: 5, windowMs: 30000 });
    expect(result.resetAt).toBe(now + 30000);
  });

  it("returns remaining 0 when exactly at limit", () => {
    const key = "test-exact-" + Date.now();
    rateLimit(key, { maxRequests: 2, windowMs: 60000 });
    const result = rateLimit(key, { maxRequests: 2, windowMs: 60000 });
    expect(result.success).toBe(true);
    expect(result.remaining).toBe(0);
  });
});
