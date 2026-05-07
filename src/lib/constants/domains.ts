export const ROOT_DOMAIN =
  process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
export const APP_SUBDOMAIN = "app";
export const ADMIN_SUBDOMAIN = "admin";
export const RESERVED_SUBDOMAINS = [
  "www",
  "app",
  "admin",
  "api",
  "mail",
  "blog",
  "docs",
  "help",
  "support",
  "status",
  "billing",
  "login",
  "signup",
  "auth",
];

export function getSubdomain(hostname: string): string | null {
  // Handle localhost (no subdomain concept in dev)
  if (hostname.includes("localhost") || hostname.includes("127.0.0.1")) {
    return null;
  }

  const parts = hostname.split(".");
  // e.g., "acme.brokerhub.com" -> parts = ["acme", "brokerhub", "com"]
  if (parts.length >= 3) {
    return parts[0];
  }
  return null;
}

export function isMainDomain(hostname: string): boolean {
  if (hostname.includes("localhost") || hostname.includes("127.0.0.1")) {
    return true; // Dev mode: main domain
  }
  const subdomain = getSubdomain(hostname);
  return subdomain === null || subdomain === "www";
}

export function isAppSubdomain(hostname: string): boolean {
  return getSubdomain(hostname) === APP_SUBDOMAIN;
}

export function isAdminSubdomain(hostname: string): boolean {
  return getSubdomain(hostname) === ADMIN_SUBDOMAIN;
}

export function isTenantSubdomain(hostname: string): boolean {
  const subdomain = getSubdomain(hostname);
  if (!subdomain) return false;
  return !RESERVED_SUBDOMAINS.includes(subdomain);
}

export function getTenantSlug(hostname: string): string | null {
  if (isTenantSubdomain(hostname)) {
    return getSubdomain(hostname);
  }
  return null;
}
