import type { Listing } from "../types/listing";

/** Short price: PKR uses Crore / Lakh, others use K / M. */
export function formatPrice(listing: Listing): string {
  const value = Number(listing.price.amount);
  const currency = listing.price.currency;
  let text: string;
  if (currency === "PKR" && value >= 1e7) text = `${trim(value / 1e7)} Cr`;
  else if (currency === "PKR" && value >= 1e5) text = `${trim(value / 1e5)} Lakh`;
  else if (value >= 1e6) text = `${trim(value / 1e6)}M`;
  else if (value >= 1e3) text = `${trim(value / 1e3)}K`;
  else text = value.toLocaleString("en-US");
  const prefix = currency === "USD" ? "$" : `${currency} `;
  const suffix = listing.purpose === "rent" ? (["AED", "SAR"].includes(currency) ? " / yr" : " / mo") : "";
  return `${prefix}${text}${suffix}`;
}

/** Size in the country's usual unit: marla / kanal in Pakistan, sqm in KSA, sqft elsewhere. */
export function formatSize(listing: Listing): string {
  if (listing.country === "pk" && listing.property_type !== "apartment") {
    const marla = Number(listing.size.marla);
    return marla >= 20 ? `${trim(marla / 20)} Kanal` : `${trim(marla)} Marla`;
  }
  if (listing.country === "sa") return `${Number(listing.size.sqm).toLocaleString("en-US")} sqm`;
  return `${Number(listing.size.sqft).toLocaleString("en-US")} sqft`;
}

function trim(n: number): string {
  return n.toFixed(2).replace(/\.?0+$/, "");
}
