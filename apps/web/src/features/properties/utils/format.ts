import type { CountryCode, Listing } from "../types/listing";

const CURRENCY: Record<CountryCode, string> = {
  ae: "AED",
  sa: "SAR",
  pk: "PKR",
  us: "USD",
};

const trim = (n: number, digits = 2) => n.toFixed(digits).replace(/\.?0+$/, "");

/** Prototype `money()`: PKR in Crore / Lakh, others as K / M (or the full number). */
export function formatMoney(
  country: CountryCode,
  value: number,
  full = false,
): string {
  if (country === "pk") {
    if (value >= 1e7) return `PKR ${trim(value / 1e7)} Cr`;
    if (value >= 1e5)
      return `PKR ${(value / 1e5).toFixed(1).replace(/\.0$/, "")} Lakh`;
    return `PKR ${Math.round(value).toLocaleString("en-US")}`;
  }
  const sym = country === "us" ? "$" : `${CURRENCY[country]} `;
  if (full) return sym + Math.round(value).toLocaleString("en-US");
  if (value >= 1e6) return `${sym}${trim(value / 1e6, value >= 1e7 ? 1 : 2)}M`;
  if (value >= 1e4) return `${sym}${Math.round(value / 1e3)}K`;
  return sym + Math.round(value).toLocaleString("en-US");
}

const isPkLand = (l: Listing) =>
  l.country === "pk" && l.property_type !== "apartment";

/** Price with "/ yr" or "/ mo" for rentals (UAE and KSA rent yearly). */
export function formatPrice(listing: Listing): string {
  const text = formatMoney(listing.country, Number(listing.price.amount));
  if (listing.purpose !== "rent") return text;
  return (
    text +
    (listing.country === "ae" || listing.country === "sa" ? " / yr" : " / mo")
  );
}

/** Size in the country's usual unit: marla / kanal in Pakistan, sqm in KSA, sqft elsewhere. */
export function formatSize(listing: Listing): string {
  if (isPkLand(listing)) {
    const marla = Math.round(Number(listing.size.marla));
    return marla >= 20 ? `${trim(marla / 20)} Kanal` : `${marla} Marla`;
  }
  if (listing.country === "sa")
    return `${Math.round(Number(listing.size.sqm)).toLocaleString("en-US")} sqm`;
  return `${Math.round(Number(listing.size.sqft)).toLocaleString("en-US")} sqft`;
}

/** Prototype `perUnit()`: price per marla (Pakistan land) or per sqft / sqm. Sales only. */
export function formatPerUnit(listing: Listing): string {
  if (listing.purpose === "rent") return "";
  const price = Number(listing.price.amount);
  if (isPkLand(listing)) {
    const marla = Number(listing.size.marla);
    return marla > 0 ? `${formatMoney("pk", price / marla)} / marla` : "";
  }
  const unit = listing.country === "sa" ? "sqm" : "sqft";
  const size = Number(
    listing.country === "sa" ? listing.size.sqm : listing.size.sqft,
  );
  return size > 0
    ? `${formatMoney(listing.country, price / size, true)} / ${unit}`
    : "";
}

/** Whole days since the listing went up (at least 1). */
export function daysListed(listing: Listing, now: number): number {
  return Math.max(
    1,
    Math.round((now - Date.parse(listing.created_at)) / 86_400_000),
  );
}
