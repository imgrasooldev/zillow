/**
 * Server-only listing calls made as the signed-in user (drafts, my ads, the review queue).
 * Public, cacheable reads stay in ../services/listings.ts.
 */
import { callApi, callApiForm } from "@/features/auth/server/backend";
import { getAccessToken } from "@/features/auth/server/session";

import type { CountryCode, Listing, ListingStatus } from "../types/listing";

export interface NewListing {
  country: CountryCode;
  city: string;
  area_name: string;
  purpose: "sale" | "rent";
  property_type: Listing["property_type"];
  title: string;
  price: string;
  size_value: string;
  size_unit: Listing["size"]["unit"];
  bedrooms: number;
  bathrooms: number;
  description: string;
  reference?: string;
}

export async function getListingAsViewer(id: string) {
  return callApi<Listing>(`/listings/${encodeURIComponent(id)}`, {
    method: "GET",
    accessToken: await getAccessToken(),
    forward: false,
  });
}

export async function myListings() {
  return callApi<Listing[]>("/listings/mine", {
    method: "GET",
    accessToken: await getAccessToken(),
    forward: false,
  });
}

export async function reviewQueue(country?: CountryCode) {
  const query = country ? `?country=${country}` : "";
  return callApi<Listing[]>(`/listings/review${query}`, {
    method: "GET",
    accessToken: await getAccessToken(),
    forward: false,
  });
}

export async function createListing(body: NewListing) {
  return callApi<Listing>("/listings", {
    body,
    accessToken: await getAccessToken(),
  });
}

export async function changeListingStatus(id: string, status: ListingStatus) {
  return callApi<Listing>(`/listings/${encodeURIComponent(id)}/status`, {
    body: { status },
    accessToken: await getAccessToken(),
  });
}

/** Forward photos (already shrunk in the browser) to the API, which cleans and stores them. */
export async function uploadListingPhotos(id: string, files: File[]) {
  const form = new FormData();
  for (const file of files) form.append("photos", file, file.name);
  return callApiForm<Listing>(
    `/listings/${encodeURIComponent(id)}/photos`,
    form,
    await getAccessToken(),
  );
}

export async function removeListingPhoto(id: string, photoId: string) {
  return callApi<Listing>(
    `/listings/${encodeURIComponent(id)}/photos/${encodeURIComponent(photoId)}`,
    { method: "DELETE", accessToken: await getAccessToken(), forward: false },
  );
}

export async function makeCoverPhoto(id: string, photoId: string) {
  return callApi<Listing>(
    `/listings/${encodeURIComponent(id)}/photos/${encodeURIComponent(photoId)}/cover`,
    { accessToken: await getAccessToken(), forward: false },
  );
}
