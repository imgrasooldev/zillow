import { apiGet } from "@/lib/api-client";

import type { Listing, ListingPage, ListingSearch } from "../types/listing";

export function searchListings(search: ListingSearch): Promise<ListingPage> {
  return apiGet<ListingPage>("/listings", { ...search, limit: 24 });
}

export function getListing(id: string): Promise<Listing> {
  return apiGet<Listing>(`/listings/${encodeURIComponent(id)}`);
}
