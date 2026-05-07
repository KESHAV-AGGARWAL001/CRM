import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, TrendingUp, CheckCircle, XCircle } from "lucide-react";
import type { DashboardStats } from "@/lib/types/dashboard";

interface StatsCardsProps {
  stats: DashboardStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Leads",
      value: stats.totalLeads,
      description: `${stats.newLeadsThisMonth} new this month`,
      icon: Users,
    },
    {
      title: "Active Leads",
      value: stats.activeLeads,
      description: "Currently in pipeline",
      icon: TrendingUp,
    },
    {
      title: "Converted",
      value: stats.convertedLeads,
      description: `${stats.conversionRate}% conversion rate`,
      icon: CheckCircle,
    },
    {
      title: "Lost",
      value: stats.lostLeads,
      description: `${stats.totalLeads > 0 ? Math.round((stats.lostLeads / stats.totalLeads) * 100) : 0}% loss rate`,
      icon: XCircle,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
