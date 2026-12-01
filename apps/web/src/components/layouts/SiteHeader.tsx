import Link from "next/link";
import { Suspense } from "react";

import { Flag, COUNTRY_INFO, type CountryCode } from "@/components/ui/Flag";
import { Icon } from "@/components/ui/Icon";
import { HeaderAccount } from "@/features/auth/components/HeaderAccount";

const COUNTRIES = Object.keys(COUNTRY_INFO) as CountryCode[];

const CATEGORIES: { label: string; href: string; isNew?: boolean }[] = [
  { label: "Buy", href: "/?purpose=sale" },
  { label: "Rent", href: "/?purpose=rent" },
  { label: "Commercial", href: "/?type=commercial" },
  { label: "Plots", href: "/?type=plot" },
  { label: "New Projects", href: "/projects" },
  { label: "Plot Finder", href: "/plot-finder", isNew: true },
  { label: "Price Index", href: "/price-index", isNew: true },
  { label: "Home Loans", href: "/home-loans" },
  { label: "Agents", href: "/agents" },
  { label: "Market", href: "/market" },
  { label: "News", href: "/news" },
];

/** Cobalt Market header (prototype `header7`): utility bar, search row and category bar. */
export function SiteHeader({ country = "ae" }: { country?: CountryCode }) {
  const info = COUNTRY_INFO[country];
  return (
    <>
      <div className="u7">
        <div className="w">
          <span>
            <Icon name="phone" />
            UAN {info.phone}
          </span>
          <Link href="/support">Help and support</Link>
          <Link href="/support?tab=complaint">Report a problem</Link>
          <Link href="/how-it-works">How Basera works</Link>
          <span style={{ marginLeft: "auto" }} />
          <span>
            <Icon name="globe" />
            EN · {info.currency} · {info.unit}
          </span>
          <details className="cpick">
            <summary>
              <Flag country={country} width={18} />
              <b>{info.name}</b>▾
            </summary>
            <div className="cmenu">
              {COUNTRIES.map((cc) => (
                <Link key={cc} href={`/?country=${cc}`} className={cc === country ? "on" : undefined}>
                  <Flag country={cc} width={22} />
                  {COUNTRY_INFO[cc].full}
                </Link>
              ))}
            </div>
          </details>
          <Link href="/for-agents">For agents</Link>
          <Link href="/admin">Admin</Link>
        </div>
      </div>
      <header className="h7">
        <div className="w hrow">
          <Link className="logo" href="/">
            <svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true">
              <rect width="34" height="34" rx="9" fill="#2453FF" />
              <path d="M7 17L17 9l10 8v9H7z" fill="#fff" />
              <rect x="14" y="19" width="6" height="7" rx="1" fill="#FF7A1A" />
            </svg>
            basera
          </Link>
          <form className="s7" action="/" role="search">
            <input type="hidden" name="country" value={country} />
            <select name="purpose" aria-label="Buy or rent" defaultValue="sale">
              <option value="sale">Buy</option>
              <option value="rent">Rent</option>
            </select>
            <input name="q" placeholder="Search city, community, project or plot number" aria-label="Search" />
            <button aria-label="Search">
              <Icon name="search" />
            </button>
          </form>
          <nav className="ic7" aria-label="Your lists">
            <Link href="/compare">
              <Icon name="compare" />
              <small>Compare</small>
            </Link>
            <Link href="/account/saved">
              <Icon name="heart" />
              <small>Saved</small>
            </Link>
            <Link href="/account/alerts">
              <Icon name="bell" />
              <small>Alerts</small>
            </Link>
            <Link href="/account/messages">
              <Icon name="chat" />
              <small>Chats</small>
            </Link>
          </nav>
          <Suspense
            fallback={
              <>
                <Link className="lg7" href="/login">
                  Log in
                </Link>
                <Link className="lg7 b" href="/register">
                  Sign up
                </Link>
              </>
            }
          >
            <HeaderAccount />
          </Suspense>
          <Link className="cta7" href="/sell">
            <Icon name="plus" />
            Post Free Ad
          </Link>
        </div>
        <nav className="c7" aria-label="Categories">
          <div className="w">
            {CATEGORIES.map((c) => (
              <Link key={c.label} href={c.href}>
                {c.label}
                {c.isNew && <em>NEW</em>}
              </Link>
            ))}
          </div>
        </nav>
      </header>
    </>
  );
}
