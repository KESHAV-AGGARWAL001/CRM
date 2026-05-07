import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { cookies } from "next/headers";
import { applyRateLimit, RATE_LIMIT_SENSITIVE } from "@/lib/helpers/with-rate-limit";

const IMPERSONATE_COOKIE = "x-impersonate-org-id";

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  if (auth.data.profile.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rl = applyRateLimit(`sa:impersonate:post:${auth.data.user.id}`, RATE_LIMIT_SENSITIVE);
  if (rl) return rl;

  const body = await request.json();
  const { organizationId } = body;

  if (!organizationId) {
    return NextResponse.json(
      { error: "organizationId is required" },
      { status: 400 }
    );
  }

  const cookieStore = await cookies();
  cookieStore.set(IMPERSONATE_COOKIE, organizationId, {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60, // 1 hour
  });

  return NextResponse.json({
    success: true,
    message: "Impersonation started",
    organizationId,
  });
}

export async function DELETE() {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  if (auth.data.profile.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rl = applyRateLimit(`sa:impersonate:delete:${auth.data.user.id}`, RATE_LIMIT_SENSITIVE);
  if (rl) return rl;

  const cookieStore = await cookies();
  cookieStore.set(IMPERSONATE_COOKIE, "", {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
  });

  return NextResponse.json({
    success: true,
    message: "Impersonation ended",
  });
}
