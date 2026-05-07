"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";
import { COMMISSION_STATUSES, getCommissionStatusConfig } from "@/lib/constants";
import { DollarSign, TrendingUp, Clock, MoreHorizontal, Receipt } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/shared/empty-state";

interface CommissionDashboardProps {
  commissions: Array<Record<string, unknown>>;
  isAdmin: boolean;
}

export function CommissionDashboard({ commissions, isAdmin }: CommissionDashboardProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const totalDeals = commissions.length;
  const totalDealValue = commissions.reduce((sum, c) => sum + Number(c.deal_value), 0);
  const totalCommission = commissions.reduce((sum, c) => sum + Number(c.commission_amount), 0);
  const pendingCommission = commissions
    .filter(c => c.status === "pending" || c.status === "approved")
    .reduce((sum, c) => sum + Number(c.commission_amount), 0);
  const paidCommission = commissions
    .filter(c => c.status === "paid")
    .reduce((sum, c) => sum + Number(c.commission_amount), 0);

  const filtered = statusFilter === "all"
    ? commissions
    : commissions.filter(c => c.status === statusFilter);

  async function updateStatus(id: string, status: string) {
    const res = await fetch(`/api/commissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        ...(status === "paid" ? { paid_date: new Date().toISOString().split("T")[0] } : {})
      }),
    });
    if (res.ok) {
      toast.success(`Commission ${status}`);
      router.refresh();
    } else {
      toast.error("Failed to update commission");
    }
  }

  const summaryCards = [
    { title: "Total Deals", value: totalDeals.toString(), icon: TrendingUp, color: "text-blue-600" },
    { title: "Total Deal Value", value: formatCurrency(totalDealValue), icon: DollarSign, color: "text-green-600" },
    { title: "Total Commission", value: formatCurrency(totalCommission), icon: DollarSign, color: "text-purple-600" },
    { title: "Pending", value: formatCurrency(pendingCommission), icon: Clock, color: "text-yellow-600", sub: `Paid: ${formatCurrency(paidCommission)}` },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{card.value}</p>
              {card.sub && <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {COMMISSION_STATUSES.map(s => (
              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No commissions found"
          description="Commission records will appear here when deals are closed"
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lead</TableHead>
                  <TableHead>Agent</TableHead>
                  <TableHead className="text-right">Deal Value</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                  <TableHead className="text-right">Commission</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Paid Date</TableHead>
                  {isAdmin && <TableHead className="w-10"></TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((commission) => {
                  const lead = commission.leads as Record<string, string> | null;
                  const agent = commission.agents as Record<string, unknown> | null;
                  const agentProfile = agent?.profiles as Record<string, string> | null;
                  const statusConfig = getCommissionStatusConfig(commission.status as string);

                  return (
                    <TableRow key={commission.id as string}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{lead?.name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground">{lead?.phone}</p>
                        </div>
                      </TableCell>
                      <TableCell>{agentProfile?.full_name || "Unknown"}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(Number(commission.deal_value))}</TableCell>
                      <TableCell className="text-right">{Number(commission.commission_rate)}%</TableCell>
                      <TableCell className="text-right font-bold">{formatCurrency(Number(commission.commission_amount))}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={statusConfig.textColor}>
                          {statusConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {commission.paid_date ? formatDate(commission.paid_date as string) : "-"}
                      </TableCell>
                      {isAdmin && (
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {commission.status === "pending" && (
                                <DropdownMenuItem onClick={() => updateStatus(commission.id as string, "approved")}>
                                  Approve
                                </DropdownMenuItem>
                              )}
                              {(commission.status === "pending" || commission.status === "approved") && (
                                <DropdownMenuItem onClick={() => updateStatus(commission.id as string, "paid")}>
                                  Mark as Paid
                                </DropdownMenuItem>
                              )}
                              {commission.status !== "cancelled" && (
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => updateStatus(commission.id as string, "cancelled")}
                                >
                                  Cancel
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
