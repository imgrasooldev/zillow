"use server";

import { redirect } from "next/navigation";

import type { FormState } from "@/features/auth/types";
import { asCountry } from "@/features/country/country";
import type { Problem } from "@/lib/api-client";

import type { Listing, ListingStatus } from "../types/listing";
import {
  changeListingStatus,
  createListing,
  makeCoverPhoto,
  removeListingPhoto,
  uploadListingPhotos,
} from "./listings";

const KINDS = new Set(["apartment", "villa", "house", "plot", "commercial"]);
const UNITS = new Set(["sqft", "sqm", "marla", "kanal"]);
const STATUSES = new Set<ListingStatus>([
  "in_review",
  "live",
  "rejected",
  "sold",
  "rented",
  "expired",
]);

type ApiProblem = Problem & {
  field?: string;
  errors?: { field: string; message: string }[];
};

function photosFrom(form: FormData): File[] {
  return form
    .getAll("photos")
    .filter((f): f is File => typeof f !== "string" && f.size > 0);
}

function text(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/** Only allow redirects back into this site. */
function safeBack(value: string, fallback: string): string {
  return value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

/** "Publish listing" on /sell: create the ad, then send it to the Basera team for review. */
export async function postAdAction(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const values: Record<string, string> = {};
  for (const name of [
    "country",
    "purpose",
    "kind",
    "city",
    "area",
    "reference",
    "beds",
    "baths",
    "size",
    "unit",
    "price",
    "title",
    "description",
  ])
    values[name] = text(form, name);

  const country = asCountry(values.country);
  const fields: Record<string, string> = {};
  if (!country) fields.country = "Pick a country.";
  if (!KINDS.has(values.kind)) fields.kind = "Pick what you are listing.";
  if (!values.city) fields.city = "Pick a city.";
  if (!values.area) fields.area = "Pick an area.";
  if (!UNITS.has(values.unit)) fields.size = "Pick a size unit.";
  if (!(Number(values.size) > 0)) fields.size = "Enter the size.";
  if (!(Number(values.price) > 0)) fields.price = "Enter the price.";
  if (values.title.length < 5)
    fields.title = "Give it a title of at least 5 characters.";
  if (Object.keys(fields).length || !country) {
    return { error: "Please check the highlighted details.", fields, values };
  }

  const plot = values.kind === "plot";
  const created = await createListing({
    country,
    city: values.city,
    area_name: values.area,
    purpose: values.purpose === "rent" ? "rent" : "sale",
    property_type: values.kind as Listing["property_type"],
    title: values.title,
    price: values.price,
    size_value: values.size,
    size_unit: values.unit as Listing["size"]["unit"],
    bedrooms: plot ? 0 : Number(values.beds) || 0,
    bathrooms: plot ? 0 : Number(values.baths) || 0,
    description: values.description,
    ...(values.reference ? { reference: values.reference } : {}),
  });
  if (!created.ok) {
    const problem = created.problem as ApiProblem;
    if (problem.status === 401) redirect("/login?next=/sell");
    const errors: Record<string, string> = {};
    if (problem.field) errors[problem.field] = problem.detail;
    for (const e of problem.errors ?? []) errors[e.field] = e.message;
    return { error: problem.detail, fields: errors, values };
  }
  const id = created.data.id;
  const files = photosFrom(form);
  if (files.length) {
    const uploaded = await uploadListingPhotos(id, files);
    if (!uploaded.ok) {
      // Keep the ad as a draft so the poster can fix the photos before review.
      const message = encodeURIComponent(uploaded.problem.detail);
      redirect(`/my-properties/photos/${id}?error=${message}`);
    }
  }
  const submitted = await changeListingStatus(id, "in_review");
  const note = submitted.ok ? "posted" : "draft";
  redirect(`/my-properties?tab=listings&${note}=${id}`);
}

/** Buttons in My Properties and Admin: submit for review, approve, reject, mark sold... */
export async function listingStatusAction(form: FormData): Promise<void> {
  const id = text(form, "id");
  const status = text(form, "status") as ListingStatus;
  const back = safeBack(text(form, "back"), "/my-properties?tab=listings");
  if (!id || !STATUSES.has(status)) redirect(back);
  const result = await changeListingStatus(id, status);
  const join = back.includes("?") ? "&" : "?";
  if (!result.ok) {
    if (result.problem.status === 401)
      redirect(`/login?next=${encodeURIComponent(back)}`);
    redirect(
      `${back}${join}error=${encodeURIComponent(result.problem.detail)}`,
    );
  }
  redirect(`${back}${join}done=${status}`);
}

/** Photos page: upload more photos to an existing ad. */
export async function addPhotosAction(form: FormData): Promise<void> {
  const id = text(form, "id");
  const back = `/my-properties/photos/${encodeURIComponent(id)}`;
  const files = photosFrom(form);
  if (!id || !files.length)
    redirect(
      `${back}?error=${encodeURIComponent("Choose at least one photo.")}`,
    );
  const result = await uploadListingPhotos(id, files);
  if (!result.ok) {
    if (result.problem.status === 401)
      redirect(`/login?next=${encodeURIComponent(back)}`);
    redirect(`${back}?error=${encodeURIComponent(result.problem.detail)}`);
  }
  redirect(`${back}?done=added`);
}

/** Photos page: remove one photo, or make it the cover. */
export async function photoAction(form: FormData): Promise<void> {
  const id = text(form, "id");
  const photoId = text(form, "photo");
  const back = `/my-properties/photos/${encodeURIComponent(id)}`;
  const result =
    text(form, "do") === "cover"
      ? await makeCoverPhoto(id, photoId)
      : await removeListingPhoto(id, photoId);
  if (!result.ok) {
    if (result.problem.status === 401)
      redirect(`/login?next=${encodeURIComponent(back)}`);
    redirect(`${back}?error=${encodeURIComponent(result.problem.detail)}`);
  }
  redirect(
    `${back}?done=${text(form, "do") === "cover" ? "cover" : "removed"}`,
  );
}
