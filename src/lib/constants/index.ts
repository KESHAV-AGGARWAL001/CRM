export const PIPELINE_STAGES = [
  { value: "new", label: "New", color: "bg-blue-500", textColor: "text-blue-700", bgLight: "bg-blue-50", order: 0 },
  { value: "contacted", label: "Contacted", color: "bg-yellow-500", textColor: "text-yellow-700", bgLight: "bg-yellow-50", order: 1 },
  { value: "site_visit_scheduled", label: "Site Visit Scheduled", color: "bg-orange-500", textColor: "text-orange-700", bgLight: "bg-orange-50", order: 2 },
  { value: "site_visit_done", label: "Site Visit Done", color: "bg-purple-500", textColor: "text-purple-700", bgLight: "bg-purple-50", order: 3 },
  { value: "negotiation", label: "Negotiation", color: "bg-pink-500", textColor: "text-pink-700", bgLight: "bg-pink-50", order: 4 },
  { value: "booking", label: "Booking", color: "bg-indigo-500", textColor: "text-indigo-700", bgLight: "bg-indigo-50", order: 5 },
  { value: "converted", label: "Converted", color: "bg-green-500", textColor: "text-green-700", bgLight: "bg-green-50", order: 6 },
  { value: "lost", label: "Lost", color: "bg-red-500", textColor: "text-red-700", bgLight: "bg-red-50", order: 7 },
] as const;

export const LEAD_SOURCES = [
  { value: "referral", label: "Referral" },
  { value: "website", label: "Website" },
  { value: "walk-in", label: "Walk-in" },
  { value: "social_media", label: "Social Media" },
  { value: "property_portal", label: "Property Portal" },
  { value: "newspaper", label: "Newspaper" },
  { value: "other", label: "Other" },
] as const;

export const PROPERTY_TYPES = [
  { value: "rent", label: "Rent" },
  { value: "buy", label: "Buy" },
  { value: "commercial", label: "Commercial" },
] as const;

export const TIMELINE_OPTIONS = [
  { value: "immediate", label: "Immediate" },
  { value: "1-3_months", label: "1-3 Months" },
  { value: "3-6_months", label: "3-6 Months" },
  { value: "6+_months", label: "6+ Months" },
] as const;

export function getStageConfig(stage: string) {
  return PIPELINE_STAGES.find((s) => s.value === stage) ?? PIPELINE_STAGES[0];
}

export function getSourceLabel(source: string) {
  return LEAD_SOURCES.find((s) => s.value === source)?.label ?? source;
}

export function getPropertyTypeLabel(type: string) {
  return PROPERTY_TYPES.find((t) => t.value === type)?.label ?? type;
}

export const PROPERTY_LISTING_TYPES = [
  { value: "apartment", label: "Apartment" },
  { value: "villa", label: "Villa" },
  { value: "plot", label: "Plot" },
  { value: "office", label: "Office" },
  { value: "shop", label: "Shop" },
  { value: "warehouse", label: "Warehouse" },
  { value: "penthouse", label: "Penthouse" },
  { value: "farmhouse", label: "Farmhouse" },
  { value: "other", label: "Other" },
] as const;

export const LISTING_TYPES = [
  { value: "rent", label: "Rent" },
  { value: "sale", label: "Sale" },
] as const;

export const FURNISHING_OPTIONS = [
  { value: "furnished", label: "Furnished" },
  { value: "semi-furnished", label: "Semi-Furnished" },
  { value: "unfurnished", label: "Unfurnished" },
] as const;

export const PROPERTY_STATUSES = [
  { value: "available", label: "Available", color: "bg-green-500", textColor: "text-green-700" },
  { value: "under_negotiation", label: "Under Negotiation", color: "bg-yellow-500", textColor: "text-yellow-700" },
  { value: "sold", label: "Sold", color: "bg-blue-500", textColor: "text-blue-700" },
  { value: "rented", label: "Rented", color: "bg-purple-500", textColor: "text-purple-700" },
  { value: "inactive", label: "Inactive", color: "bg-gray-500", textColor: "text-gray-700" },
] as const;

export const DOCUMENT_CATEGORIES = [
  { value: "id_proof", label: "ID Proof" },
  { value: "address_proof", label: "Address Proof" },
  { value: "agreement", label: "Agreement" },
  { value: "receipt", label: "Receipt" },
  { value: "brochure", label: "Brochure" },
  { value: "photo", label: "Photo" },
  { value: "floor_plan", label: "Floor Plan" },
  { value: "legal", label: "Legal" },
  { value: "other", label: "Other" },
] as const;

export const COMMISSION_STATUSES = [
  { value: "pending", label: "Pending", color: "bg-yellow-500", textColor: "text-yellow-700" },
  { value: "approved", label: "Approved", color: "bg-blue-500", textColor: "text-blue-700" },
  { value: "paid", label: "Paid", color: "bg-green-500", textColor: "text-green-700" },
  { value: "cancelled", label: "Cancelled", color: "bg-red-500", textColor: "text-red-700" },
] as const;

export const MESSAGE_CHANNELS = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "sms", label: "SMS" },
  { value: "email", label: "Email" },
] as const;

export function getPropertyStatusConfig(status: string) {
  return PROPERTY_STATUSES.find((s) => s.value === status) ?? PROPERTY_STATUSES[0];
}

export function getCommissionStatusConfig(status: string) {
  return COMMISSION_STATUSES.find((s) => s.value === status) ?? COMMISSION_STATUSES[0];
}
