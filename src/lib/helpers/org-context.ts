import { headers } from "next/headers";

export function getOrgFromRequest(request: Request): {
  orgId: string | null;
  orgSlug: string | null;
} {
  return {
    orgId: request.headers.get("x-organization-id"),
    orgSlug: request.headers.get("x-organization-slug"),
  };
}

export async function getOrgFromServerHeaders(): Promise<{
  orgId: string | null;
  orgSlug: string | null;
}> {
  const headersList = await headers();
  return {
    orgId: headersList.get("x-organization-id"),
    orgSlug: headersList.get("x-organization-slug"),
  };
}
