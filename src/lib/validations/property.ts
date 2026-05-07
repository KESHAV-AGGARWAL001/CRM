import { z } from "zod";

export const createPropertySchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().optional(),
  pincode: z.string().optional(),
  property_type: z.enum(["apartment", "villa", "plot", "office", "shop", "warehouse", "penthouse", "farmhouse", "other"]),
  listing_type: z.enum(["rent", "sale"]),
  price: z.coerce.number().min(0, "Price must be positive"),
  area_sqft: z.coerce.number().min(0).optional().nullable(),
  bedrooms: z.coerce.number().min(0).optional().nullable(),
  bathrooms: z.coerce.number().min(0).optional().nullable(),
  furnishing: z.enum(["furnished", "semi-furnished", "unfurnished"]).optional().nullable(),
  amenities: z.array(z.string()).optional().default([]),
  owner_name: z.string().optional(),
  owner_phone: z.string().optional(),
  owner_email: z.string().email().optional().or(z.literal("")),
});

export const updatePropertySchema = createPropertySchema.partial().extend({
  status: z.enum(["available", "under_negotiation", "sold", "rented", "inactive"]).optional(),
});

export type CreatePropertyInput = z.infer<typeof createPropertySchema>;
export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;
