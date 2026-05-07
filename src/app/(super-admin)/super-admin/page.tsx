import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { PageHeader } from "@/components/shared/page-header";
import { OrgStatsCards } from "@/components/super-admin/org-stats-cards";
import { MrrChart } from "@/components/super-admin/mrr-chart";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

async function fetchStats() {
  const headersList = await headers();
  const cookie = headersList.get("cookie") ?? "";
  const host = headersList.get("host") ?? "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";

  const res = await fetch(`${protocol}://${host}/api/super-admin/stats`, {
    headers: { cookie },
    cache: "no-store",
  });

  if (!res.ok) return null;
  return res.json();
}

export default async function SuperAdminDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const stats = await fetchStats();

  if (!stats) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Admin Dashboard"
          description="Platform overview and management"
        />
        <p className="text-muted-foreground">Failed to load statistics.</p>
      </div>
    );
  }

  const planBadgeVariant: Record<string, "default" | "secondary" | "outline"> = {
    free: "outline",
    pro: "secondary",
    enterprise: "default",
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        description="Platform overview and management"
      />

      <OrgStatsCards
        totalOrganizations={stats.totalOrganizations}
        totalUsers={stats.totalUsers}
        mrr={stats.mrr}
        activeOrganizations={stats.activeOrganizations}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <MrrChart
          planDistribution={stats.planDistribution}
          mrr={stats.mrr}
        />

        <Card>
          <CardHeader>
            <CardTitle>Recent Organizations</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentOrganizations.map(
                  (org: {
                    id: string;
                    name: string;
                    slug: string;
                    plan: string;
                    created_at: string;
                  }) => (
                    <TableRow key={org.id}>
                      <TableCell className="font-medium">{org.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {org.slug}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={planBadgeVariant[org.plan] ?? "outline"}
                          className="capitalize"
                        >
                          {org.plan}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(org.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </TableCell>
                    </TableRow>
                  )
                )}
                {stats.recentOrganizations.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground"
                    >
                      No organizations yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
