import Link from "next/link";
import type { ReactNode } from "react";

import { COUNTRY_INFO, type CountryCode } from "@/components/ui/Flag";
import { Skyline } from "@/components/ui/Skyline";

/** Prototype `authShell`: gradient art panel with skyline and quote, form pane on the right. */
export function AuthShell({
  children,
  country = "ae",
}: {
  children: ReactNode;
  country?: CountryCode;
}) {
  const info = COUNTRY_INFO[country];
  return (
    <div className="x-auth">
      <div className="x-art">
        <Link className="logo" href="/">
          basera
        </Link>
        <div>
          <h2>Every home in {info.full}, one honest price.</h2>
          <p>
            {info.trust}. Save homes, book tours and talk to verified agents.
          </p>
        </div>
        <div className="q">
          “Found our villa in two weekends. The price estimate was spot on.”
          <div style={{ marginTop: 8, fontWeight: 800 }}>
            Priya · homeowner in {info.city}
          </div>
        </div>
        <Skyline country={country} className="sky" />
      </div>
      <div className="x-pane">
        <div>
          <Link className="x-mlogo" href="/">
            basera
            <i />
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}

export function TermsNote() {
  return (
    <p className="m" style={{ fontSize: 12.5, marginTop: 18 }}>
      By continuing you agree to our{" "}
      <Link href="/terms" style={{ textDecoration: "underline" }}>
        Terms
      </Link>{" "}
      and{" "}
      <Link href="/privacy" style={{ textDecoration: "underline" }}>
        Privacy policy
      </Link>
      .
    </p>
  );
}
