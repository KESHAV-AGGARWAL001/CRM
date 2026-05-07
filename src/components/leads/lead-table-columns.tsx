"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal, Eye, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LeadStageBadge } from "./lead-stage-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getSourceLabel, getPropertyTypeLabel } from "@/lib/constants";
import type { LeadWithAgent } from "@/lib/types/lead";

export const columns: ColumnDef<LeadWithAgent>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Name
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <Link
        href={`/leads/${row.original.id}`}
        className="font-medium text-primary hover:underline"
      >
        {row.getValue("name")}
      </Link>
    ),
  },
  {
    accessorKey: "phone",
    header: "Phone",
  },
  {
    accessorKey: "stage",
    header: "Stage",
    cell: ({ row }) => <LeadStageBadge stage={row.getValue("stage")} />,
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "property_type",
    header: "Type",
    cell: ({ row }) => getPropertyTypeLabel(row.getValue("property_type")),
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    id: "budget",
    header: "Budget",
    cell: ({ row }) => {
      const min = row.original.budget_min;
      const max = row.original.budget_max;
      if (!min && !max) return <span className="text-muted-foreground">-</span>;
      if (min && max) return `${formatCurrency(min)} - ${formatCurrency(max)}`;
      if (min) return `From ${formatCurrency(min)}`;
      return `Up to ${formatCurrency(max!)}`;
    },
  },
  {
    accessorKey: "source",
    header: "Source",
    cell: ({ row }) => getSourceLabel(row.getValue("source")),
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    id: "agent",
    header: "Agent",
    cell: ({ row }) => {
      const agent = row.original.agents;
      if (!agent?.profiles) {
        return <span className="text-muted-foreground">Unassigned</span>;
      }
      return agent.profiles.full_name;
    },
  },
  {
    accessorKey: "created_at",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Created
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => formatDate(row.getValue("created_at")),
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <Link href={`/leads/${row.original.id}`}>
            <DropdownMenuItem>
              <Eye className="mr-2 h-4 w-4" />
              View
            </DropdownMenuItem>
          </Link>
          <Link href={`/leads/${row.original.id}/edit`}>
            <DropdownMenuItem>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
          </Link>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];
