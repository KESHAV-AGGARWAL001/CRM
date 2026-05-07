"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building,
  UserPlus,
  Settings,
  CreditCard,
  FileText,
  PlusCircle,
  Search,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

interface SearchResult {
  id: string;
  name: string;
  type: "lead" | "property";
}

const pages = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Leads", href: "/leads", icon: Users },
  { name: "Properties", href: "/properties", icon: Building },
  { name: "Agents", href: "/agents", icon: UserPlus },
  { name: "Commissions", href: "/commissions", icon: CreditCard },
  { name: "Reports", href: "/reports", icon: FileText },
  { name: "Settings", href: "/settings", icon: Settings },
];

const actions = [
  { name: "New Lead", href: "/leads/new", icon: PlusCircle },
  { name: "New Property", href: "/properties/new", icon: PlusCircle },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const search = useCallback(async (value: string) => {
    setQuery(value);
    if (value.length < 2) {
      setResults([]);
      return;
    }

    try {
      const [leadsRes, propertiesRes] = await Promise.all([
        fetch(`/api/leads?search=${encodeURIComponent(value)}&limit=5`),
        fetch(`/api/properties?search=${encodeURIComponent(value)}&limit=5`),
      ]);

      const items: SearchResult[] = [];

      if (leadsRes.ok) {
        const data = await leadsRes.json();
        const leads = Array.isArray(data) ? data : data.leads ?? [];
        leads.slice(0, 5).forEach((l: { id: string; name: string }) =>
          items.push({ id: l.id, name: l.name, type: "lead" })
        );
      }

      if (propertiesRes.ok) {
        const data = await propertiesRes.json();
        const props = Array.isArray(data) ? data : data.properties ?? [];
        props.slice(0, 5).forEach((p: { id: string; title: string }) =>
          items.push({ id: p.id, name: p.title, type: "property" })
        );
      }

      setResults(items);
    } catch {
      setResults([]);
    }
  }, []);

  function navigate(href: string) {
    setOpen(false);
    setQuery("");
    setResults([]);
    router.push(href);
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput
        placeholder="Search leads, properties, pages..."
        value={query}
        onValueChange={search}
      />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        {results.length > 0 && (
          <CommandGroup heading="Search Results">
            {results.map((r) => (
              <CommandItem
                key={`${r.type}-${r.id}`}
                onSelect={() =>
                  navigate(r.type === "lead" ? `/leads/${r.id}` : `/properties/${r.id}`)
                }
              >
                {r.type === "lead" ? (
                  <Users className="mr-2 h-4 w-4" />
                ) : (
                  <Building className="mr-2 h-4 w-4" />
                )}
                <span>{r.name}</span>
                <span className="ml-auto text-xs text-muted-foreground capitalize">
                  {r.type}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        <CommandGroup heading="Pages">
          {pages.map((page) => (
            <CommandItem key={page.href} onSelect={() => navigate(page.href)}>
              <page.icon className="mr-2 h-4 w-4" />
              {page.name}
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Actions">
          {actions.map((action) => (
            <CommandItem key={action.href} onSelect={() => navigate(action.href)}>
              <action.icon className="mr-2 h-4 w-4" />
              {action.name}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
