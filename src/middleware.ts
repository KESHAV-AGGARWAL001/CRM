import { NextResponse, type NextRequest } from "next/server";
import {
  isMainDomain,
  isAppSubdomain,
  isAdminSubdomain,
  getTenantSlug,
} from "@/lib/constants/domains";
import { resolveTenant } from "@/lib/helpers/tenant";
import { createMiddlewareSupabaseClient } from "@/lib/supabase/middleware";
import {
  CSRF_COOKIE_NAME,
  CSRF_HEADER_NAME,
  generateCsrfToken,
  validateCsrfToken,
} from "@/lib/helpers/csrf";

export async function middleware(request: NextRequest) {
  const hostname = request.headers.get("host") || "localhost:3000";
  const pathname = request.nextUrl.pathname;

  // Create Supabase client for session management
  const { supabase, getResponse } = createMiddlewareSupabaseClient(request);

  // Refresh session
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // CSRF protection for mutating API requests
  const isMutatingApi =
    pathname.startsWith("/api/") &&
    !pathname.startsWith("/api/billing/webhook") &&
    !pathname.startsWith("/api/health") &&
    ["POST", "PATCH", "PUT", "DELETE"].includes(request.method);

  if (isMutatingApi) {
    const cookieToken = request.cookies.get(CSRF_COOKIE_NAME)?.value;
    const headerToken = request.headers.get(CSRF_HEADER_NAME);
    if (!validateCsrfToken(cookieToken, headerToken)) {
      return NextResponse.json(
        { error: "Invalid CSRF token" },
        { status: 403 }
      );
    }
  }

  // Ensure CSRF cookie exists
  const hasCsrfCookie = request.cookies.has(CSRF_COOKIE_NAME);

  // MFA enforcement: if user has MFA enrolled but hasn't verified this session,
  // redirect to /verify-mfa (skip for auth pages, API routes, and verify-mfa itself)
  const isMfaExempt =
    pathname.startsWith("/api/") ||
    pathname.startsWith("/verify-mfa") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password");

  if (user && !isMfaExempt) {
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
      const url = request.nextUrl.clone();
      url.pathname = "/verify-mfa";
      return NextResponse.redirect(url);
    }
  }

  const isAuthPage =
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/invite") ||
    pathname.startsWith("/onboarding");

  // ============================================================
  // DEV MODE: localhost handling
  // ============================================================
  const isDev =
    hostname.includes("localhost") || hostname.includes("127.0.0.1");

  if (isDev) {
    // Marketing pages at root / and /pricing, /features
    const isMarketingPage =
      pathname === "/" ||
      pathname.startsWith("/pricing") ||
      pathname.startsWith("/features");

    // Super admin pages
    const isSuperAdminPage = pathname.startsWith("/super-admin");

    if (isMarketingPage) {
      return withCsrfCookie(getResponse());
    }

    if (isSuperAdminPage) {
      if (!user) {
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        return NextResponse.redirect(url);
      }
      return withCsrfCookie(getResponse());
    }

    // Auth pages
    if (isAuthPage) {
      if (
        user &&
        !pathname.startsWith("/onboarding") &&
        !pathname.startsWith("/invite")
      ) {
        const url = request.nextUrl.clone();
        url.pathname = "/dashboard";
        return NextResponse.redirect(url);
      }
      return withCsrfCookie(getResponse());
    }

    // Dashboard pages — require auth
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }

    // Dev mode: resolve org from env var or user's membership
    const devOrgSlug = process.env.NEXT_PUBLIC_DEV_ORG_SLUG;
    if (devOrgSlug) {
      const tenant = await resolveTenant(devOrgSlug);
      if (tenant) {
        const response = getResponse();
        response.headers.set("x-organization-id", tenant.id);
        response.headers.set("x-organization-slug", tenant.slug);
        return withCsrfCookie(response);
      }
    }

    return withCsrfCookie(getResponse());
  }

  // ============================================================
  // PRODUCTION: Subdomain-based routing
  // ============================================================

  // 1. Main domain (brokerhub.com / www.brokerhub.com) -> Marketing
  if (isMainDomain(hostname)) {
    // Allow all pages — marketing site is public
    // Auth pages are accessible here too
    if (isAuthPage) {
      if (
        user &&
        !pathname.startsWith("/onboarding") &&
        !pathname.startsWith("/invite")
      ) {
        const url = request.nextUrl.clone();
        url.pathname = "/dashboard";
        return NextResponse.redirect(url);
      }
    }
    return withCsrfCookie(getResponse());
  }

  // 2. App subdomain (app.brokerhub.com) -> Auth pages
  if (isAppSubdomain(hostname)) {
    if (user && !isAuthPage) {
      return withCsrfCookie(getResponse());
    }
    return withCsrfCookie(getResponse());
  }

  // 3. Admin subdomain (admin.brokerhub.com) -> Super admin
  if (isAdminSubdomain(hostname)) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
    return withCsrfCookie(getResponse());
  }

  // 4. Tenant subdomain ({slug}.brokerhub.com)
  const tenantSlug = getTenantSlug(hostname);
  if (tenantSlug) {
    // Resolve tenant
    const tenant = await resolveTenant(tenantSlug);

    if (!tenant) {
      // Unknown tenant -> redirect to main domain
      const url = new URL(
        `https://${process.env.NEXT_PUBLIC_ROOT_DOMAIN || "brokerhub.com"}`
      );
      return NextResponse.redirect(url);
    }

    if (!tenant.is_active) {
      // Disabled tenant
      const url = new URL(
        `https://${process.env.NEXT_PUBLIC_ROOT_DOMAIN || "brokerhub.com"}`
      );
      return NextResponse.redirect(url);
    }

    // Auth pages on tenant subdomain
    if (isAuthPage) {
      if (user && !pathname.startsWith("/invite")) {
        const url = request.nextUrl.clone();
        url.pathname = "/dashboard";
        return NextResponse.redirect(url);
      }
      const response = getResponse();
      response.headers.set("x-organization-id", tenant.id);
      response.headers.set("x-organization-slug", tenant.slug);
      return withCsrfCookie(response);
    }

    // Protected pages — require auth
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }

    const response = getResponse();
    response.headers.set("x-organization-id", tenant.id);
    response.headers.set("x-organization-slug", tenant.slug);
    return withCsrfCookie(response);
  }

  // Fallback
  return withCsrfCookie(getResponse());
}

function withCsrfCookie(response: NextResponse): NextResponse {
  if (!response.cookies.get(CSRF_COOKIE_NAME)) {
    response.cookies.set(CSRF_COOKIE_NAME, generateCsrfToken(), {
      path: "/",
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
