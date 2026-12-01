import { Suspense } from "react";

import { Band } from "@/components/layouts/Band";
import { COUNTRY_INFO } from "@/components/ui/Flag";
import { getCountry } from "@/features/country/server";
import { SellForm } from "@/features/properties/components/SellForm";
import { MARKETS } from "@/features/properties/market";
import type { CountryCode } from "@/features/properties/types/listing";

const TRUST_NOTE: Record<CountryCode, string> = {
  ae: "We check the DLD permit before it goes live.",
  sa: "We check the REGA licence before it goes live.",
  pk: "Our team checks every listing before it goes live.",
  us: "Our team checks every listing before it goes live.",
};

/** Post an ad (prototype `pageSell`). Signed-in visitors only (proxy.ts). */
async function Sell() {
  const country = await getCountry();
  const info = COUNTRY_INFO[country];
  const trust = /^(DLD|REGA|MLS)/.test(info.trust)
    ? info.trust
    : info.trust.charAt(0).toLowerCase() + info.trust.slice(1);
  return (
    <>
      <title>Sell or rent out your property · Basera</title>
      <Band
        home={info.full}
        eyebrow={`Sellers · ${info.full}`}
        title="Sell your property on Basera"
        text={`Reach serious buyers in ${info.full}. Free for owners, ${trust}.`}
        crumb="List property"
      />
      <SellForm
        country={country}
        market={MARKETS[country]}
        trustNote={TRUST_NOTE[country]}
        currency={info.currency}
      />
    </>
  );
}

export default function SellPage() {
  return (
    <Suspense
      fallback={
        <div className="w" style={{ padding: "40px 0" }}>
          Loading…
        </div>
      }
    >
      <Sell />
    </Suspense>
  );
}
