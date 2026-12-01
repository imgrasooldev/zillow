import { cookies } from "next/headers";

import type { CountryCode } from "@/features/properties/types/listing";

import { COUNTRY_COOKIE, DEFAULT_COUNTRY, asCountry } from "./country";

/** The visitor's market. `?country=` links set the cookie in proxy.ts. Call inside <Suspense>. */
export async function getCountry(): Promise<CountryCode> {
  const jar = await cookies();
  return asCountry(jar.get(COUNTRY_COOKIE)?.value) ?? DEFAULT_COUNTRY;
}
