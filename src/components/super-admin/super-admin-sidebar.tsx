"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  ArrowLeft,
  Shield,
} from "lucide-react";

const navigation = [
  {
    name: "Dashboard",
    href: "/super-admin",
    icon: LayoutDashboard,
  },
  {
    name: "Organizations",
    href: "/super-admin/organizations",
    icon: Building2,
  },
  {
    name: "Users",
    href: "/super-admin/users",
    icon: Users,
  },
  {
    name: "Subscriptions",
    href: "/super-admin/subscriptions",
    icon: CreditCard,
  },
];

export function SuperAdminSidebar() {
  const pathname = usePathname();

  return (
    <div className="flex w-64 flex-col border-r bg-card">
      <div className="flex h-16 items-center gap-2 border-b px-4">
        <Shield className="h-6 w-6 shrink-0 text-primary" />
        <span className="truncate text-lg font-semibold">Admin Panel</span>
      </div>

      <ScrollArea className="flex-1 py-4">
        <nav className="space-y-1 px-2">
          {navigation.map((item) => {
            const isActive =
              item.href === "/super-admin"
                ? pathname === "/super-admin"
                : pathname.startsWith(item.href);

            return (
              <Link key={item.href} href={item.href}>
                <span
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      <div className="border-t p-2">
        <Link href="/dashboard">
          <span className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground">
            <ArrowLeft className="h-4 w-4 shrink-0" />
            Back to App
          </span>
        </Link>
      </div>
    </div>
  );
}
