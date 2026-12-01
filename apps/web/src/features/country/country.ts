import type { CountryCode } from "@/features/properties/types/listing";

export const COUNTRY_COOKIE = "basera_cc";
export const COUNTRY_CODES: readonly CountryCode[] = ["ae", "sa", "pk", "us"];
export const DEFAULT_COUNTRY: CountryCode = "ae";

export function asCountry(value: unknown): CountryCode | undefined {
  return typeof value === "string" &&
    (COUNTRY_CODES as readonly string[]).includes(value)
    ? (value as CountryCode)
    : undefined;
}
