"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Kanban,
  ListTodo,
  Settings,
  ChevronLeft,
  ChevronRight,
  Building2,
  Home,
  FileText,
  DollarSign,
  MessageSquare,
  CalendarDays,
  BarChart3,
  Activity,
} from "lucide-react";

interface SidebarProps {
  userRole: "owner" | "admin" | "agent";
  userName: string;
  userEmail: string;
  orgName?: string;
  orgLogo?: string | null;
  planSlug?: string;
}

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["owner", "admin", "agent"],
  },
  {
    name: "Leads",
    href: "/leads",
    icon: ListTodo,
    roles: ["owner", "admin", "agent"],
  },
  {
    name: "Kanban Board",
    href: "/leads/kanban",
    icon: Kanban,
    roles: ["owner", "admin", "agent"],
  },
  {
    name: "Properties",
    href: "/properties",
    icon: Home,
    roles: ["owner", "admin", "agent"],
  },
  {
    name: "Calendar",
    href: "/calendar",
    icon: CalendarDays,
    roles: ["owner", "admin", "agent"],
  },
  {
    name: "Messages",
    href: "/messages",
    icon: MessageSquare,
    roles: ["owner", "admin", "agent"],
  },
  {
    name: "Documents",
    href: "/documents",
    icon: FileText,
    roles: ["owner", "admin", "agent"],
  },
  {
    name: "Commissions",
    href: "/commissions",
    icon: DollarSign,
    roles: ["owner", "admin", "agent"],
  },
  {
    name: "Reports",
    href: "/reports",
    icon: BarChart3,
    roles: ["owner", "admin", "agent"],
  },
  {
    name: "Activity",
    href: "/activity",
    icon: Activity,
    roles: ["owner", "admin", "agent"],
  },
  {
    name: "Agents",
    href: "/agents",
    icon: Users,
    roles: ["owner", "admin"],
  },
  {
    name: "Assignments",
    href: "/assignments",
    icon: UserPlus,
    roles: ["owner", "admin"],
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
    roles: ["owner", "admin", "agent"],
  },
];

export function Sidebar({
  userRole,
  orgName,
  orgLogo,
  planSlug,
}: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const filteredNav = navigation.filter((item) =>
    item.roles.includes(userRole)
  );

  return (
    <div
      className={cn(
        "relative flex flex-col border-r bg-card transition-all duration-300 ease-in-out",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex h-16 items-center gap-2 border-b px-4">
        {orgLogo ? (
          <Image
            src={orgLogo}
            alt={orgName ?? "Organization"}
            width={28}
            height={28}
            className="h-7 w-7 shrink-0 rounded-lg object-contain"
          />
        ) : (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary">
            <Building2 className="h-4 w-4 text-primary-foreground" />
          </div>
        )}
        {!collapsed && (
          <div className="flex flex-col overflow-hidden">
            <span className="truncate text-lg font-semibold">
              {orgName ?? "BrokerHub"}
            </span>
            {planSlug && (
              <Badge
                variant={
                  planSlug === "enterprise"
                    ? "default"
                    : planSlug === "pro"
                    ? "secondary"
                    : "outline"
                }
                className="mt-0.5 w-fit text-[10px] capitalize"
              >
                {planSlug}
              </Badge>
            )}
          </div>
        )}
      </div>

      <ScrollArea className="flex-1 py-4">
        <nav className="space-y-1 px-2">
          {filteredNav.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <Link key={item.href} href={item.href}>
                <span
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-primary/10 text-primary border-l-2 border-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                    collapsed && "justify-center px-2 border-l-0"
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {!collapsed && item.name}
                </span>
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      <Button
        variant="ghost"
        size="icon"
        className="absolute -right-3 top-20 z-10 h-6 w-6 rounded-full border bg-background shadow-soft"
        onClick={() => setCollapsed(!collapsed)}
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3" />
        ) : (
          <ChevronLeft className="h-3 w-3" />
        )}
      </Button>
    </div>
  );
}
