import Link from "next/link";
import { Suspense } from "react";

import { Flag, COUNTRY_INFO, type CountryCode } from "@/components/ui/Flag";
import { Icon, type IconName } from "@/components/ui/Icon";
import {
  HeaderAccount,
  SignInLink,
} from "@/features/auth/components/HeaderAccount";
import { DEFAULT_COUNTRY } from "@/features/country/country";
import { getCountry } from "@/features/country/server";

import { CategoryBar, CategoryBarFallback } from "./CategoryBar";

const COUNTRIES = Object.keys(COUNTRY_INFO) as CountryCode[];

const UTIL: [IconName, string, string][] = [
  ["bell", "Notifications", "/account/alerts"],
  ["search", "My Searches", "/account/searches"],
  ["heart", "Favorites", "/account/saved"],
  ["chat", "Chats", "/account/messages"],
  ["doc", "My Ads", "/my-properties?tab=listings"],
  ["cal", "Tours", "/account/tours"],
];

const TOOLS: [IconName, string, string][] = [
  ["map", "Plot Finder", "/plot-finder"],
  ["trend", "Price Index", "/price-index"],
  ["compare", "Compare", "/compare"],
  ["doc", "Calculators", "/calculators"],
  ["home", "My Properties", "/my-properties"],
  ["doc", "News", "/news"],
  ["chat", "Support", "/support"],
  ["spark", "How it works", "/how-it-works"],
];

/** Souk Red header (prototype `header()` for design 1): verify bar, logo row, categories, tools. */
export function SiteHeader() {
  return (
    <>
      <div className="vbar">
        <Icon name="shield" /> Join us in building a safer community. Get
        verified to boost your credibility with buyers and agents.{" "}
        <Link href="/register">
          <span>Verify now</span>
        </Link>
      </div>
      <header className="h1">
        <Suspense fallback={<HeaderRow country={DEFAULT_COUNTRY} />}>
          <CountryHeaderRow />
        </Suspense>
        <nav className="cbar" aria-label="Categories">
          <Suspense fallback={<CategoryBarFallback />}>
            <CategoryBar />
          </Suspense>
        </nav>
        <Suspense fallback={<ToolsBar country={DEFAULT_COUNTRY} />}>
          <CountryToolsBar />
        </Suspense>
      </header>
    </>
  );
}

async function CountryHeaderRow() {
  return <HeaderRow country={await getCountry()} />;
}

async function CountryToolsBar() {
  return <ToolsBar country={await getCountry()} />;
}

function HeaderRow({ country }: { country: CountryCode }) {
  const info = COUNTRY_INFO[country];
  return (
    <div className="w hrow">
      <Link className="logo" href="/">
        basera
        <i />
      </Link>
      <details className="cpick">
        <summary>
          <Flag country={country} width={20} />
          <b>{info.name}</b>
          <span>▾</span>
        </summary>
        <div className="cmenu">
          {COUNTRIES.map((cc) => (
            <Link
              key={cc}
              href={`/?country=${cc}`}
              prefetch={false}
              className={cc === country ? "on" : undefined}
            >
              <Flag country={cc} width={24} />
              {COUNTRY_INFO[cc].full}
              <span className="m" style={{ marginLeft: "auto", fontSize: 12 }}>
                {COUNTRY_INFO[cc].currency}
              </span>
            </Link>
          ))}
        </div>
      </details>
      <div className="util">
        {UTIL.map(([icon, label, href]) => (
          <Link key={label} href={href}>
            <Icon name={icon} />
            {label}
          </Link>
        ))}
      </div>
      <Suspense fallback={<SignInLink />}>
        <HeaderAccount />
      </Suspense>
      <Link className="cta" href="/sell">
        Place <span className="ctx">Your </span>Ad
      </Link>
    </div>
  );
}

function ToolsBar({ country }: { country: CountryCode }) {
  const info = COUNTRY_INFO[country];
  return (
    <div className="tb12">
      <div className="w">
        {TOOLS.map(([icon, label, href]) => (
          <Link key={label} href={href}>
            <Icon name={icon} />
            {label}
          </Link>
        ))}
        <span style={{ marginLeft: "auto" }} />
        <Link href="/preferences">
          <Icon name="globe" />
          EN · {info.currency} · {info.unit} ▾
        </Link>
        <Link href="/admin">Admin</Link>
      </div>
    </div>
  );
}
