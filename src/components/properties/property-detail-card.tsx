"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getPropertyStatusConfig, PROPERTY_LISTING_TYPES, FURNISHING_OPTIONS } from "@/lib/constants";
import { MapPin, BedDouble, Bath, Maximize, Phone, Mail, User, FileText, Calendar } from "lucide-react";

interface PropertyDetailCardProps {
  property: Record<string, unknown>;
  documents: Array<Record<string, unknown>>;
}

export function PropertyDetailCard({ property, documents }: PropertyDetailCardProps) {
  const statusConfig = getPropertyStatusConfig(property.status as string);
  const profile = property.profiles as Record<string, string> | null;
  const typeLabel = PROPERTY_LISTING_TYPES.find(t => t.value === property.property_type)?.label || property.property_type;
  const furnishLabel = FURNISHING_OPTIONS.find(f => f.value === property.furnishing)?.label;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-xl">{property.title as string}</CardTitle>
              <div className="mt-1 flex items-center gap-1 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{property.address as string}, {property.city as string}{property.state ? `, ${property.state}` : ""}{property.pincode ? ` - ${property.pincode}` : ""}</span>
              </div>
            </div>
            <Badge className={statusConfig.textColor}>{statusConfig.label}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <p className="text-sm text-muted-foreground">Price</p>
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(property.price as number)}
                {property.listing_type === "rent" && <span className="text-sm font-normal text-muted-foreground">/month</span>}
              </p>
            </div>
            <Separator orientation="vertical" className="h-12" />
            <div className="flex gap-6">
              {property.bedrooms != null && (
                <div className="flex items-center gap-2">
                  <BedDouble className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{property.bedrooms as number}</p>
                    <p className="text-xs text-muted-foreground">Bedrooms</p>
                  </div>
                </div>
              )}
              {property.bathrooms != null && (
                <div className="flex items-center gap-2">
                  <Bath className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{property.bathrooms as number}</p>
                    <p className="text-xs text-muted-foreground">Bathrooms</p>
                  </div>
                </div>
              )}
              {property.area_sqft != null && (
                <div className="flex items-center gap-2">
                  <Maximize className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{property.area_sqft as number}</p>
                    <p className="text-xs text-muted-foreground">Sq Ft</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">Property Type</p>
              <p className="font-medium">{typeLabel}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Listing Type</p>
              <p className="font-medium">{property.listing_type === "rent" ? "For Rent" : "For Sale"}</p>
            </div>
            {furnishLabel && (
              <div>
                <p className="text-sm text-muted-foreground">Furnishing</p>
                <p className="font-medium">{furnishLabel}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-muted-foreground">Listed On</p>
              <p className="font-medium">{formatDate(property.created_at as string)}</p>
            </div>
          </div>

          {property.description && (
            <>
              <Separator />
              <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">Description</p>
                <p className="whitespace-pre-wrap text-sm">{property.description as string}</p>
              </div>
            </>
          )}

          {(property.amenities as string[])?.length > 0 && (
            <>
              <Separator />
              <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">Amenities</p>
                <div className="flex flex-wrap gap-2">
                  {(property.amenities as string[]).map((a, i) => (
                    <Badge key={i} variant="secondary">{a}</Badge>
                  ))}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {(property.owner_name || property.owner_phone || property.owner_email) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Owner Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {property.owner_name && (
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>{property.owner_name as string}</span>
              </div>
            )}
            {property.owner_phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{property.owner_phone as string}</span>
              </div>
            )}
            {property.owner_email && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{property.owner_email as string}</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {profile && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Listed By</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                {profile.full_name?.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)}
              </div>
              <div>
                <p className="font-medium">{profile.full_name}</p>
                <p className="text-sm text-muted-foreground">{profile.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Documents ({documents.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {documents.length === 0 ? (
            <p className="text-sm text-muted-foreground">No documents attached</p>
          ) : (
            <div className="space-y-2">
              {documents.map((doc) => {
                const uploader = doc.profiles as Record<string, string> | null;
                return (
                  <div key={doc.id as string} className="flex items-center justify-between rounded-md border p-3">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{doc.name as string}</p>
                        <p className="text-xs text-muted-foreground">
                          {uploader?.full_name && `Uploaded by ${uploader.full_name} · `}
                          {formatDate(doc.created_at as string)}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">{doc.category as string}</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
