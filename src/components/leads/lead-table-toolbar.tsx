"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PIPELINE_STAGES, LEAD_SOURCES, PROPERTY_TYPES } from "@/lib/constants";
import { X } from "lucide-react";

interface Filters {
  search: string;
  stage: string;
  source: string;
  property_type: string;
}

interface LeadTableToolbarProps {
  filters: Filters;
  onFilterChange: (filters: Filters) => void;
}

export function LeadTableToolbar({
  filters,
  onFilterChange,
}: LeadTableToolbarProps) {
  const hasFilters =
    filters.search || filters.stage || filters.source || filters.property_type;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <Input
        placeholder="Search leads..."
        value={filters.search}
        onChange={(e) =>
          onFilterChange({ ...filters, search: e.target.value })
        }
        className="max-w-sm"
      />
      <Select
        value={filters.stage}
        onValueChange={(value) =>
          onFilterChange({ ...filters, stage: value === "all" ? "" : value })
        }
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="All Stages" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Stages</SelectItem>
          {PIPELINE_STAGES.map((stage) => (
            <SelectItem key={stage.value} value={stage.value}>
              {stage.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={filters.source}
        onValueChange={(value) =>
          onFilterChange({ ...filters, source: value === "all" ? "" : value })
        }
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="All Sources" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Sources</SelectItem>
          {LEAD_SOURCES.map((source) => (
            <SelectItem key={source.value} value={source.value}>
              {source.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={filters.property_type}
        onValueChange={(value) =>
          onFilterChange({
            ...filters,
            property_type: value === "all" ? "" : value,
          })
        }
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="All Types" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          {PROPERTY_TYPES.map((type) => (
            <SelectItem key={type.value} value={type.value}>
              {type.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hasFilters && (
        <Button
          variant="ghost"
          onClick={() =>
            onFilterChange({
              search: "",
              stage: "",
              source: "",
              property_type: "",
            })
          }
        >
          <X className="mr-2 h-4 w-4" />
          Clear
        </Button>
      )}
    </div>
  );
}
