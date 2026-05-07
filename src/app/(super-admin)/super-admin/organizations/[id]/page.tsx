import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { OrgDetailActions } from "@/components/super-admin/org-detail-actions";
import { ArrowLeft } from "lucide-react";

async function fetchOrgDetail(id: string) {
  const headersList = await headers();
  const cookie = headersList.get("cookie") ?? "";
  const host = headersList.get("host") ?? "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";

  const res = await fetch(
    `${protocol}://${host}/api/super-admin/organizations/${id}`,
    {
      headers: { cookie },
      cache: "no-store",
    }
  );

  if (!res.ok) return null;
  return res.json();
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function OrgDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await fetchOrgDetail(id);

  if (!data) {
    notFound();
  }

  const { organization, subscription, members, usage } = data;

  const plan = subscription?.subscription_plans;
  const planBadgeVariant: Record<string, "default" | "secondary" | "outline"> = {
    free: "outline",
    pro: "secondary",
    enterprise: "default",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/super-admin/organizations">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title={organization.name}
          description={`Slug: ${organization.slug}`}
        />
      </div>

      {/* Organization Info + Actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Organization Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="font-medium text-muted-foreground">Name</dt>
                <dd className="mt-1">{organization.name}</dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Slug</dt>
                <dd className="mt-1">{organization.slug}</dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Status</dt>
                <dd className="mt-1">
                  <Badge
                    variant={organization.is_active ? "default" : "destructive"}
                  >
                    {organization.is_active ? "Active" : "Inactive"}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Created</dt>
                <dd className="mt-1">
                  {new Date(organization.created_at).toLocaleDateString(
                    "en-IN",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    }
                  )}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <OrgDetailActions
          orgId={organization.id}
          isActive={organization.is_active}
        />
      </div>

      {/* Subscription + Usage */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Subscription</CardTitle>
            <CardDescription>Current plan and billing details</CardDescription>
          </CardHeader>
          <CardContent>
            {subscription ? (
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Plan</dt>
                  <dd>
                    <Badge
                      variant={planBadgeVariant[plan?.slug] ?? "outline"}
                      className="capitalize"
                    >
                      {plan?.name ?? "Unknown"}
                    </Badge>
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="capitalize">{subscription.status}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Billing Cycle</dt>
                  <dd className="capitalize">
                    {subscription.billing_cycle ?? "N/A"}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Monthly Price</dt>
                  <dd>{formatINR(plan?.price_monthly ?? 0)}</dd>
                </div>
                {subscription.current_period_end && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Period Ends</dt>
                    <dd>
                      {new Date(
                        subscription.current_period_end
                      ).toLocaleDateString("en-IN")}
                    </dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">
                No subscription found
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usage</CardTitle>
            <CardDescription>Resource utilization</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Agents</dt>
                <dd>
                  {usage.agents}
                  {plan?.max_agents != null && (
                    <span className="text-muted-foreground">
                      {" "}
                      / {plan.max_agents}
                    </span>
                  )}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Leads</dt>
                <dd>
                  {usage.leads}
                  {plan?.max_leads != null && (
                    <span className="text-muted-foreground">
                      {" "}
                      / {plan.max_leads}
                    </span>
                  )}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Documents</dt>
                <dd>{usage.documents}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      {/* Members */}
      <Card>
        <CardHeader>
          <CardTitle>Members ({members.length})</CardTitle>
          <CardDescription>
            Organization team members and their roles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Org Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map(
                (member: {
                  id: string;
                  role: string;
                  is_active: boolean;
                  joined_at: string;
                  profiles: {
                    id: string;
                    full_name: string;
                    email: string;
                  };
                }) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium">
                      {member.profiles?.full_name ?? "Unknown"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {member.profiles?.email ?? "-"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {member.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={member.is_active ? "default" : "destructive"}
                      >
                        {member.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(member.joined_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </TableCell>
                  </TableRow>
                )
              )}
              {members.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground"
                  >
                    No members found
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
