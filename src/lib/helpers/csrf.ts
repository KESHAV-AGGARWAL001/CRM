import { timingSafeEqual } from "crypto";

export const CSRF_COOKIE_NAME = "csrf-token";
export const CSRF_HEADER_NAME = "x-csrf-token";

export function generateCsrfToken(): string {
  return crypto.randomUUID();
}

export function validateCsrfToken(
  cookieToken: string | undefined,
  headerToken: string | null
): boolean {
  if (!cookieToken || !headerToken) return false;
  if (cookieToken.length !== headerToken.length) return false;

  try {
    const a = Buffer.from(cookieToken, "utf-8");
    const b = Buffer.from(headerToken, "utf-8");
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
