import { describe, it, expect } from "vitest";
import { createPropertySchema, updatePropertySchema } from "../property";

const validProperty = {
  title: "3 BHK Apartment in Andheri",
  address: "123 MG Road",
  city: "Mumbai",
  property_type: "apartment" as const,
  listing_type: "sale" as const,
  price: 8500000,
};

describe("createPropertySchema", () => {
  it("accepts valid property data", () => {
    const result = createPropertySchema.safeParse(validProperty);
    expect(result.success).toBe(true);
  });

  it("accepts full data with all optional fields", () => {
    const result = createPropertySchema.safeParse({
      ...validProperty,
      description: "Spacious apartment with sea view",
      state: "Maharashtra",
      pincode: "400053",
      area_sqft: 1200,
      bedrooms: 3,
      bathrooms: 2,
      furnishing: "semi-furnished",
      amenities: ["parking", "gym", "pool"],
      owner_name: "Suresh Mehta",
      owner_phone: "+919999888877",
      owner_email: "suresh@example.com",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing title", () => {
    const result = createPropertySchema.safeParse({ ...validProperty, title: "" });
    expect(result.success).toBe(false);
  });

  it("rejects missing address", () => {
    const result = createPropertySchema.safeParse({ ...validProperty, address: "" });
    expect(result.success).toBe(false);
  });

  it("rejects missing city", () => {
    const result = createPropertySchema.safeParse({ ...validProperty, city: "" });
    expect(result.success).toBe(false);
  });

  it("accepts all 9 valid property_type values", () => {
    const types = ["apartment", "villa", "plot", "office", "shop", "warehouse", "penthouse", "farmhouse", "other"];
    for (const property_type of types) {
      const result = createPropertySchema.safeParse({ ...validProperty, property_type });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid property_type", () => {
    const result = createPropertySchema.safeParse({ ...validProperty, property_type: "bungalow" });
    expect(result.success).toBe(false);
  });

  it("accepts rent and sale listing_type", () => {
    expect(createPropertySchema.safeParse({ ...validProperty, listing_type: "rent" }).success).toBe(true);
    expect(createPropertySchema.safeParse({ ...validProperty, listing_type: "sale" }).success).toBe(true);
  });

  it("rejects invalid listing_type", () => {
    const result = createPropertySchema.safeParse({ ...validProperty, listing_type: "lease" });
    expect(result.success).toBe(false);
  });

  it("coerces price from string", () => {
    const result = createPropertySchema.safeParse({ ...validProperty, price: "5000000" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.price).toBe(5000000);
    }
  });

  it("rejects negative price", () => {
    const result = createPropertySchema.safeParse({ ...validProperty, price: -100 });
    expect(result.success).toBe(false);
  });

  it("accepts all valid furnishing values and null", () => {
    for (const furnishing of ["furnished", "semi-furnished", "unfurnished"]) {
      expect(createPropertySchema.safeParse({ ...validProperty, furnishing }).success).toBe(true);
    }
    expect(createPropertySchema.safeParse({ ...validProperty, furnishing: null }).success).toBe(true);
  });

  it("rejects invalid furnishing value", () => {
    const result = createPropertySchema.safeParse({ ...validProperty, furnishing: "partial" });
    expect(result.success).toBe(false);
  });

  it("defaults amenities to empty array", () => {
    const result = createPropertySchema.safeParse(validProperty);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.amenities).toEqual([]);
    }
  });

  it("accepts empty string owner_email", () => {
    const result = createPropertySchema.safeParse({ ...validProperty, owner_email: "" });
    expect(result.success).toBe(true);
  });

  it("rejects invalid owner_email", () => {
    const result = createPropertySchema.safeParse({ ...validProperty, owner_email: "not-email" });
    expect(result.success).toBe(false);
  });
});

describe("updatePropertySchema", () => {
  it("accepts empty object (all fields optional)", () => {
    const result = updatePropertySchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("accepts all valid status values", () => {
    const statuses = ["available", "under_negotiation", "sold", "rented", "inactive"];
    for (const status of statuses) {
      const result = updatePropertySchema.safeParse({ status });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid status", () => {
    const result = updatePropertySchema.safeParse({ status: "deleted" });
    expect(result.success).toBe(false);
  });

  it("accepts partial property updates", () => {
    const result = updatePropertySchema.safeParse({ title: "Updated Title", price: 9000000 });
    expect(result.success).toBe(true);
  });
});
