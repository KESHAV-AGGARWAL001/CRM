export interface Property {
  id: string;
  title: string;
  description: string | null;
  address: string;
  city: string;
  state: string | null;
  pincode: string | null;
  property_type: "apartment" | "villa" | "plot" | "office" | "shop" | "warehouse" | "penthouse" | "farmhouse" | "other";
  listing_type: "rent" | "sale";
  price: number;
  area_sqft: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  furnishing: "furnished" | "semi-furnished" | "unfurnished" | null;
  amenities: string[];
  images: string[];
  status: "available" | "under_negotiation" | "sold" | "rented" | "inactive";
  owner_name: string | null;
  owner_phone: string | null;
  owner_email: string | null;
  listed_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface PropertyWithAgent extends Property {
  profiles: {
    full_name: string;
    email: string;
    avatar_url: string | null;
  } | null;
}

export type PropertyInsert = Omit<Property, "id" | "created_at" | "updated_at">;
export type PropertyUpdate = Partial<PropertyInsert>;
