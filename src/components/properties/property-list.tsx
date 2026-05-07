"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { PROPERTY_LISTING_TYPES, LISTING_TYPES, PROPERTY_STATUSES, getPropertyStatusConfig } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import { MapPin, BedDouble, Bath, Maximize, User, X, Building2 } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

interface PropertyListProps {
  properties: Array<Record<string, unknown>>;
}

export function PropertyList({ properties: initialProperties }: PropertyListProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [listingFilter, setListingFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const filtered = initialProperties.filter((p) => {
    const matchSearch = !search ||
      (p.title as string)?.toLowerCase().includes(search.toLowerCase()) ||
      (p.city as string)?.toLowerCase().includes(search.toLowerCase()) ||
      (p.address as string)?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    const matchListing = listingFilter === "all" || p.listing_type === listingFilter;
    const matchType = typeFilter === "all" || p.property_type === typeFilter;
    return matchSearch && matchStatus && matchListing && matchType;
  });

  const hasFilters = search || statusFilter !== "all" || listingFilter !== "all" || typeFilter !== "all";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          placeholder="Search properties..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {PROPERTY_STATUSES.map((s) => (
              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={listingFilter} onValueChange={setListingFilter}>
          <SelectTrigger className="w-32"><SelectValue placeholder="Listing" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Listings</SelectItem>
            {LISTING_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {PROPERTY_LISTING_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={() => { setSearch(""); setStatusFilter("all"); setListingFilter("all"); setTypeFilter("all"); }}>
            <X className="mr-1 h-4 w-4" /> Clear
          </Button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Building2} title="No properties found" description={hasFilters ? "Try adjusting your filters" : "Add your first property listing"} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((property) => {
            const statusConfig = getPropertyStatusConfig(property.status as string);
            const profile = property.profiles as Record<string, string> | null;

            return (
              <Link key={property.id as string} href={`/properties/${property.id}`}>
                <Card className="cursor-pointer transition-shadow hover:shadow-md">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="line-clamp-1 text-base">{property.title as string}</CardTitle>
                      <Badge variant="secondary" className={`${statusConfig.textColor} shrink-0`}>
                        {statusConfig.label}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      <span className="line-clamp-1">{property.city as string}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-xl font-bold text-primary">
                      {formatCurrency(property.price as number)}
                      {property.listing_type === "rent" && <span className="text-sm font-normal text-muted-foreground">/month</span>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">{PROPERTY_LISTING_TYPES.find(t => t.value === property.property_type)?.label}</Badge>
                      <Badge variant="outline">{property.listing_type === "rent" ? "For Rent" : "For Sale"}</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      {property.bedrooms != null && (
                        <span className="flex items-center gap-1"><BedDouble className="h-3.5 w-3.5" />{property.bedrooms as number} Bed</span>
                      )}
                      {property.bathrooms != null && (
                        <span className="flex items-center gap-1"><Bath className="h-3.5 w-3.5" />{property.bathrooms as number} Bath</span>
                      )}
                      {property.area_sqft != null && (
                        <span className="flex items-center gap-1"><Maximize className="h-3.5 w-3.5" />{property.area_sqft as number} sqft</span>
                      )}
                    </div>
                    {profile && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <User className="h-3 w-3" />
                        <span>Listed by {profile.full_name}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
