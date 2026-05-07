"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Kanban,
  ListTodo,
  Settings,
  Menu,
  Building2,
  Home,
  FileText,
  DollarSign,
  MessageSquare,
  CalendarDays,
  BarChart3,
} from "lucide-react";

interface MobileNavProps {
  userRole: "owner" | "admin" | "agent";
  orgName?: string;
  orgLogo?: string | null;
  planSlug?: string;
}

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["owner", "admin", "agent"] },
  { name: "Leads", href: "/leads", icon: ListTodo, roles: ["owner", "admin", "agent"] },
  { name: "Kanban Board", href: "/leads/kanban", icon: Kanban, roles: ["owner", "admin", "agent"] },
  { name: "Properties", href: "/properties", icon: Home, roles: ["owner", "admin", "agent"] },
  { name: "Calendar", href: "/calendar", icon: CalendarDays, roles: ["owner", "admin", "agent"] },
  { name: "Messages", href: "/messages", icon: MessageSquare, roles: ["owner", "admin", "agent"] },
  { name: "Documents", href: "/documents", icon: FileText, roles: ["owner", "admin", "agent"] },
  { name: "Commissions", href: "/commissions", icon: DollarSign, roles: ["owner", "admin", "agent"] },
  { name: "Reports", href: "/reports", icon: BarChart3, roles: ["owner", "admin", "agent"] },
  { name: "Agents", href: "/agents", icon: Users, roles: ["owner", "admin"] },
  { name: "Assignments", href: "/assignments", icon: UserPlus, roles: ["owner", "admin"] },
  { name: "Settings", href: "/settings", icon: Settings, roles: ["owner", "admin", "agent"] },
];

const planBadgeVariant: Record<string, "default" | "secondary" | "outline"> = {
  free: "outline",
  pro: "secondary",
  enterprise: "default",
};

export function MobileNav({ userRole, orgName, orgLogo, planSlug }: MobileNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const filteredNav = navigation.filter((item) => item.roles.includes(userRole));

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0">
        <div className="flex h-16 items-center gap-2 border-b px-4">
          {orgLogo ? (
            <Image
              src={orgLogo}
              alt={orgName ?? "Organization"}
              width={24}
              height={24}
              className="h-6 w-6 shrink-0 rounded object-contain"
            />
          ) : (
            <Building2 className="h-6 w-6 text-primary" />
          )}
          <div className="flex flex-col overflow-hidden">
            <span className="truncate text-lg font-semibold">
              {orgName ?? "BrokerHub"}
            </span>
            {planSlug && (
              <Badge
                variant={planBadgeVariant[planSlug] ?? "outline"}
                className="mt-0.5 w-fit text-[10px] capitalize"
              >
                {planSlug}
              </Badge>
            )}
          </div>
        </div>
        <nav className="space-y-1 p-2">
          {filteredNav.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
                <span
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
