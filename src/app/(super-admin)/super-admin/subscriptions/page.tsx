import { headers } from "next/headers";
import { PageHeader } from "@/components/shared/page-header";
import { MrrChart } from "@/components/super-admin/mrr-chart";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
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
import { DollarSign } from "lucide-react";

async function fetchData() {
  const headersList = await headers();
  const cookie = headersList.get("cookie") ?? "";
  const host = headersList.get("host") ?? "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";

  const [statsRes, orgsRes] = await Promise.all([
    fetch(`${protocol}://${host}/api/super-admin/stats`, {
      headers: { cookie },
      cache: "no-store",
    }),
    fetch(
      `${protocol}://${host}/api/super-admin/organizations?page=1&limit=50`,
      {
        headers: { cookie },
        cache: "no-store",
      }
    ),
  ]);

  const stats = statsRes.ok ? await statsRes.json() : null;
  const orgs = orgsRes.ok ? await orgsRes.json() : null;

  return { stats, orgs };
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function SubscriptionsPage() {
  const { stats, orgs } = await fetchData();

  if (!stats) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Subscriptions"
          description="Subscription and revenue overview"
        />
        <p className="text-muted-foreground">Failed to load data.</p>
      </div>
    );
  }

  const planBadgeVariant: Record<string, "default" | "secondary" | "outline"> = {
    free: "outline",
    pro: "secondary",
    enterprise: "default",
  };

  const statusBadgeVariant: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
    active: "default",
    trialing: "secondary",
    past_due: "destructive",
    cancelled: "destructive",
    expired: "outline",
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscriptions"
        description="Subscription and revenue overview"
      />

      {/* MRR Summary Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle>Monthly Recurring Revenue</CardTitle>
            <CardDescription>Total MRR from active subscriptions</CardDescription>
          </div>
          <DollarSign className="h-5 w-5 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{formatINR(stats.mrr)}</div>
          <div className="mt-2 flex gap-4 text-sm text-muted-foreground">
            <span>Free: {stats.planDistribution.free ?? 0}</span>
            <span>Pro: {stats.planDistribution.pro ?? 0}</span>
            <span>Enterprise: {stats.planDistribution.enterprise ?? 0}</span>
          </div>
        </CardContent>
      </Card>

      {/* Chart */}
      <MrrChart planDistribution={stats.planDistribution} mrr={stats.mrr} />

      {/* Subscription list */}
      <Card>
        <CardHeader>
          <CardTitle>All Subscriptions</CardTitle>
          <CardDescription>
            Organization subscription details across the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Organization</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Members</TableHead>
                <TableHead>Leads</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(orgs?.organizations ?? []).map(
                (org: {
                  id: string;
                  name: string;
                  plan: string;
                  planName: string;
                  subscriptionStatus: string | null;
                  memberCount: number;
                  leadCount: number;
                  created_at: string;
                }) => (
                  <TableRow key={org.id}>
                    <TableCell className="font-medium">{org.name}</TableCell>
                    <TableCell>
                      <Badge
                        variant={planBadgeVariant[org.plan] ?? "outline"}
                        className="capitalize"
                      >
                        {org.planName}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {org.subscriptionStatus ? (
                        <Badge
                          variant={
                            statusBadgeVariant[org.subscriptionStatus] ??
                            "outline"
                          }
                          className="capitalize"
                        >
                          {org.subscriptionStatus}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>{org.memberCount}</TableCell>
                    <TableCell>{org.leadCount}</TableCell>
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
              {(!orgs?.organizations || orgs.organizations.length === 0) && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center text-muted-foreground"
                  >
                    No subscriptions found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
