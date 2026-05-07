import { headers } from "next/headers";
import { PageHeader } from "@/components/shared/page-header";
import { UsersTable } from "@/components/super-admin/users-table";

async function fetchUsers() {
  const headersList = await headers();
  const cookie = headersList.get("cookie") ?? "";
  const host = headersList.get("host") ?? "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";

  const res = await fetch(
    `${protocol}://${host}/api/super-admin/users?page=1&limit=20`,
    {
      headers: { cookie },
      cache: "no-store",
    }
  );

  if (!res.ok) return null;
  return res.json();
}

export default async function UsersPage() {
  const data = await fetchUsers();

  if (!data) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Users"
          description="Manage all platform users"
        />
        <p className="text-muted-foreground">Failed to load users.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Manage all platform users"
      />
      <UsersTable
        initialUsers={data.users}
        initialTotal={data.total}
        initialPage={data.page}
        initialLimit={data.limit}
        initialTotalPages={data.totalPages}
      />
    </div>
  );
}
