"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, DollarSign, CreditCard } from "lucide-react";

interface OrgStatsCardsProps {
  totalOrganizations: number;
  totalUsers: number;
  mrr: number;
  activeOrganizations: number;
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function OrgStatsCards({
  totalOrganizations,
  totalUsers,
  mrr,
  activeOrganizations,
}: OrgStatsCardsProps) {
  const cards = [
    {
      title: "Total Organizations",
      value: totalOrganizations.toLocaleString("en-IN"),
      description: `${activeOrganizations} currently active`,
      icon: Building2,
    },
    {
      title: "Total Users",
      value: totalUsers.toLocaleString("en-IN"),
      description: "Across all organizations",
      icon: Users,
    },
    {
      title: "Monthly Revenue",
      value: formatINR(mrr),
      description: "MRR from active subscriptions",
      icon: DollarSign,
    },
    {
      title: "Active Subscriptions",
      value: activeOrganizations.toLocaleString("en-IN"),
      description: `${totalOrganizations - activeOrganizations} inactive`,
      icon: CreditCard,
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
