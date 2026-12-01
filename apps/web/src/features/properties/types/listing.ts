/** Shapes of the listings API (will be generated from OpenAPI in packages/generated-clients). */

export type CountryCode = "ae" | "sa" | "pk" | "us";
export type Purpose = "sale" | "rent";
export type PropertyType =
  "apartment" | "villa" | "house" | "plot" | "commercial";
export type AreaUnit = "sqft" | "sqm" | "marla" | "kanal";
export type ListingStatus =
  "draft" | "in_review" | "live" | "rejected" | "expired" | "sold" | "rented";

export interface ListingPhoto {
  id: string;
  url: string;
  thumb_url: string;
  width: number;
  height: number;
}

export interface Listing {
  id: string;
  country: CountryCode;
  city: string;
  area_name: string;
  purpose: Purpose;
  property_type: PropertyType;
  status: ListingStatus;
  title: string;
  price: { amount: string; currency: string };
  size: {
    value: string;
    unit: AreaUnit;
    sqft: string;
    sqm: string;
    marla: string;
  };
  bedrooms: number;
  bathrooms: number;
  latitude: number | null;
  longitude: number | null;
  description: string;
  reference: string | null;
  photos: ListingPhoto[];
  created_at: string;
  updated_at: string;
}

export interface ListingPage {
  items: Listing[];
  next_cursor: string | null;
}

export type ListingSort = "newest" | "price_asc" | "price_desc";

export interface ListingSearch {
  country: CountryCode;
  purpose?: Purpose;
  type?: PropertyType;
  city?: string;
  q?: string;
  min_bedrooms?: number;
  max_price?: number;
  sort?: ListingSort;
  cursor?: string;
  limit?: number;
}

export const COUNTRIES: Record<CountryCode, { name: string; unit: AreaUnit }> =
  {
    ae: { name: "UAE", unit: "sqft" },
    sa: { name: "Saudi Arabia", unit: "sqm" },
    pk: { name: "Pakistan", unit: "marla" },
    us: { name: "USA", unit: "sqft" },
  };
