"use client";

import { useMemo, useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { LeadTableToolbar } from "./lead-table-toolbar";
import { columns } from "./lead-table-columns";
import type { LeadWithAgent } from "@/lib/types/lead";

interface LeadTableProps {
  leads: LeadWithAgent[];
}

export function LeadTable({ leads }: LeadTableProps) {
  const [filters, setFilters] = useState({
    search: "",
    stage: "",
    source: "",
    property_type: "",
  });

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (filters.stage && lead.stage !== filters.stage) return false;
      if (filters.source && lead.source !== filters.source) return false;
      if (filters.property_type && lead.property_type !== filters.property_type)
        return false;
      if (filters.search) {
        const search = filters.search.toLowerCase();
        return (
          lead.name.toLowerCase().includes(search) ||
          lead.phone.toLowerCase().includes(search) ||
          (lead.email?.toLowerCase().includes(search) ?? false) ||
          (lead.preferred_location?.toLowerCase().includes(search) ?? false)
        );
      }
      return true;
    });
  }, [leads, filters]);

  return (
    <div className="space-y-4">
      <LeadTableToolbar filters={filters} onFilterChange={setFilters} />
      <DataTable columns={columns} data={filteredLeads} />
    </div>
  );
}
