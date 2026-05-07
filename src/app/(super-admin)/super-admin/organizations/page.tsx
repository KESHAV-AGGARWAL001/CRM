import { headers } from "next/headers";
import { PageHeader } from "@/components/shared/page-header";
import { OrgTable } from "@/components/super-admin/org-table";

async function fetchOrganizations() {
  const headersList = await headers();
  const cookie = headersList.get("cookie") ?? "";
  const host = headersList.get("host") ?? "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";

  const res = await fetch(
    `${protocol}://${host}/api/super-admin/organizations?page=1&limit=20`,
    {
      headers: { cookie },
      cache: "no-store",
    }
  );

  if (!res.ok) return null;
  return res.json();
}

export default async function OrganizationsPage() {
  const data = await fetchOrganizations();

  if (!data) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Organizations"
          description="Manage all platform organizations"
        />
        <p className="text-muted-foreground">
          Failed to load organizations.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizations"
        description="Manage all platform organizations"
      />
      <OrgTable
        initialOrganizations={data.organizations}
        initialTotal={data.total}
        initialPage={data.page}
        initialLimit={data.limit}
        initialTotalPages={data.totalPages}
      />
    </div>
  );
}
