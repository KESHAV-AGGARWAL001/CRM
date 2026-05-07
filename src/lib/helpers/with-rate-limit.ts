import { NextResponse } from "next/server";
import { rateLimit } from "./rate-limit";

export const RATE_LIMIT_READ = { maxRequests: 60, windowMs: 60_000 };
export const RATE_LIMIT_WRITE = { maxRequests: 20, windowMs: 60_000 };
export const RATE_LIMIT_SENSITIVE = { maxRequests: 10, windowMs: 60_000 };
export const RATE_LIMIT_BULK = { maxRequests: 5, windowMs: 60_000 };

export function applyRateLimit(
  key: string,
  opts: { maxRequests: number; windowMs: number } = RATE_LIMIT_WRITE
): NextResponse | null {
  const result = rateLimit(key, opts);
  if (!result.success) {
    const retryAfter = Math.ceil((result.resetAt - Date.now()) / 1000);
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfter) },
      }
    );
  }
  return null;
}
