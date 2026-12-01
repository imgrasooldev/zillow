import Link from "next/link";
import { Suspense } from "react";

import { COUNTRY_INFO, Flag } from "@/components/ui/Flag";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Skyline } from "@/components/ui/Skyline";
import { COUNTRY_CODES, DEFAULT_COUNTRY } from "@/features/country/country";
import { getCountry } from "@/features/country/server";
import {
  ArtSvg,
  ListingPicture,
} from "@/features/properties/components/ListingArt";
import { ListingCard } from "@/features/properties/components/ListingCard";
import { MARKETS } from "@/features/properties/market";
import { searchListings } from "@/features/properties/services/listings";
import type { CountryCode, Listing } from "@/features/properties/types/listing";
import {
  daysListed,
  formatMoney,
  formatPrice,
} from "@/features/properties/utils/format";

type LinkItem = [icon: IconName, title: string, text: string, href: string];

const plural = (s: string) =>
  s.endsWith("y") ? `${s.slice(0, -1)}ies` : `${s}s`;
const bare = (money: string) => money.replace(/^\S+ /, "");

const HERO_TABS = [
  ["buy", "Buy"],
  ["rent", "Rent"],
  ["offplan", "Off-Plan"],
  ["projects", "New Projects"],
  ["commercial", "Commercial"],
  ["estimate", "Estimate"],
];

const CATEGORIES: [string, IconName, [string, string][]][] = [
  [
    "Homes for sale",
    "home",
    [
      ["Apartments", "/search?purpose=sale&type=apartment"],
      ["Villas", "/search?purpose=sale&type=villa"],
      ["Townhouses", "/search?purpose=sale&type=house"],
      ["Penthouses", "/search?purpose=sale&type=apartment"],
    ],
  ],
  [
    "Homes for rent",
    "key",
    [
      ["Apartments", "/search?purpose=rent&type=apartment"],
      ["Villas", "/search?purpose=rent&type=villa"],
      ["Rooms", "/search?purpose=rent"],
      ["Short stays", "/search?purpose=rent"],
    ],
  ],
  [
    "Off-plan",
    "build",
    [
      ["Payment plans", "/off-plan"],
      ["Handover 2026", "/off-plan"],
      ["Handover 2027", "/off-plan"],
      ["Launches", "/projects"],
    ],
  ],
  [
    "Commercial",
    "doc",
    [
      ["Offices", "/search?type=commercial"],
      ["Shops", "/search?type=commercial"],
      ["Warehouses", "/search?type=commercial"],
      ["Buildings", "/search?type=commercial"],
    ],
  ],
  [
    "Land and plots",
    "area",
    [
      ["Residential", "/search?type=plot"],
      ["Commercial", "/search?type=plot"],
      ["Instalments", "/search?type=plot"],
      ["Corner plots", "/search?type=plot"],
    ],
  ],
];

const STEPS: LinkItem[] = [
  ["search", "Search", "Filters, map and AI search", "/search?purpose=sale"],
  ["eye", "Explore", "Photos, 3D, SkyTour, video", "/search?purpose=sale"],
  ["compare", "Compare", "Side by side, offer insights", "/compare"],
  ["chat", "Contact", "Call, chat, WhatsApp, email", "/agents"],
  ["cal", "Visit", "Book in-person or video tours", "/search?purpose=sale"],
  ["bank", "Finance", "Buy Ability, loans, instalments", "/home-loans"],
  ["key", "Move in", "Deal, documents, after-sale help", "/support"],
];

function tools(country: CountryCode): LinkItem[] {
  const index =
    country === "pk"
      ? "Marla and Kanal rates"
      : `Rates per ${COUNTRY_INFO[country].unit}`;
  return [
    ["tag", "Home value estimate", "AI valuation for any address", "/estimate"],
    ["bank", "Buy Ability", "How much can I afford?", "/home-loans"],
    [
      "doc",
      "Mortgage and instalments",
      "Monthly and quarterly plans",
      "/calculators",
    ],
    ["compare", "Compare homes", "Up to 4 side by side", "/compare"],
    ["map", "Plot Finder", "Every plot on a society map", "/plot-finder"],
    ["trend", "Price Index", index, "/price-index"],
    ["home", "Rental Manager", "Listings, tenants and rent", "/rental-manager"],
    ["user", "Agent Finder", "Ratings and reviews", "/agents"],
  ];
}

const RECORDS: Record<CountryCode, string> = {
  ae: "DLD",
  sa: "REGA",
  pk: "society",
  us: "county",
};

async function load(country: CountryCode) {
  try {
    const [buys, rents] = await Promise.all([
      searchListings({ country, purpose: "sale", limit: 12 }),
      searchListings({ country, purpose: "rent", limit: 6 }),
    ]);
    return {
      buys: buys.items,
      rents: rents.items,
      error: null,
      now: Date.now(),
    };
  } catch {
    return {
      buys: [] as Listing[],
      rents: [] as Listing[],
      error: "Listings could not be loaded. Please try again soon.",
      now: Date.now(),
    };
  }
}

function monthly(
  price: number,
  down: number,
  rate: number,
  years: number,
): number {
  const r = rate / 1200;
  const n = years * 12;
  return (price * (1 - down / 100) * r) / (1 - Math.pow(1 + r, -n));
}

function Rail({
  list,
  now,
  tab,
}: {
  list: Listing[];
  now: number;
  tab: string;
}) {
  return (
    <div className="rail5">
      {list.map((l, i) => (
        <ListingCard
          key={l.id}
          listing={l}
          uid={`${tab}${i}`}
          footRight={`${daysListed(l, now)}d on Basera`}
        />
      ))}
    </div>
  );
}

/** Souk Red home (prototype `pageHome` for design 1 plus the extra design 1 and 2 sections). */
async function Home() {
  const country = await getCountry();
  const info = COUNTRY_INFO[country];
  const market = MARKETS[country];
  const city = Object.keys(market.cities)[0];
  const areas = market.cities[city];
  const { buys, rents, error, now } = await load(country);
  const banks = [...market.banks].sort((a, b) => a[4] - b[4]);
  const firstPrice = buys[0] ? Number(buys[0].price.amount) : 0;
  const hintPrice = buys[2] ?? buys[0];

  const all = [...buys, ...rents];
  const trending = [...new Set(all.map((l) => l.area_name))]
    .map((area) => {
      const list = all.filter((l) => l.area_name === area);
      return { area, city: list[0].city, first: list[0], count: list.length };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return (
    <>
      <div className="w">
        <section className="hero">
          <Skyline
            country={country}
            width={1200}
            height={300}
            colors={["#4A5A82", "#2A3556", "#FFD9A0"]}
            ground={{ height: 30, fill: "#1E2740" }}
          />
          <form className="hc" action="/search">
            <h1>The best place to buy, rent or invest in a home in {city}</h1>
            <div className="tabs">
              {HERO_TABS.map(([value, label], i) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="mode"
                    value={value}
                    defaultChecked={i === 0}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <div className="ai">
              <div>
                <Icon name="search" />
                <input
                  name="q"
                  aria-label="Search"
                  placeholder={`Try asking for "2-bed apartment in ${areas[1]?.[0] ?? city}${
                    hintPrice
                      ? ` under ${bare(formatMoney(country, Number(hintPrice.price.amount) * 1.1))}`
                      : ""
                  } with a sea view"`}
                />
                <em>✦ AI</em>
                <i />
                <button type="submit" aria-label="Search">
                  <b>➤</b>
                </button>
              </div>
            </div>
          </form>
        </section>

        <div className="cntry">
          {COUNTRY_CODES.map((cc) => (
            <Link
              key={cc}
              href={`/?country=${cc}`}
              prefetch={false}
              className={cc === country ? "on" : undefined}
            >
              <Flag country={cc} width={34} />
              <div>
                <b>{COUNTRY_INFO[cc].full}</b>
                <small>
                  Homes in{" "}
                  {Object.keys(MARKETS[cc].cities).slice(0, 2).join(", ")}
                </small>
              </div>
            </Link>
          ))}
        </div>

        <Link
          className="bn"
          href="/estimate"
          style={{ background: "linear-gradient(90deg,#fff,#FDECEC)" }}
        >
          <svg viewBox="0 0 160 88" aria-hidden="true">
            <rect x="44" y="34" width="34" height="54" fill="#E04A4F" />
            <rect x="78" y="48" width="26" height="40" fill="#F0A0A3" />
            <path
              d="M0 70L30 54 60 60 96 30 160 12"
              fill="none"
              stroke="#D7141A"
              strokeWidth="2.5"
            />
            <circle cx="96" cy="30" r="4.5" fill="#D7141A" />
          </svg>
          <div className="t">
            <b>Know your property value instantly with Basera Estimate</b>
            <span className="m">
              A price range from recent {RECORDS[country]} transactions, updated
              every week.
            </span>
          </div>
          <span className="btn">Get your estimate ›</span>
        </Link>

        <Link
          className="bn"
          href="/home-loans"
          style={{ background: "linear-gradient(90deg,#FFF3E6,#FDE3D6)" }}
        >
          <svg viewBox="0 0 160 88" aria-hidden="true">
            <circle
              cx="80"
              cy="50"
              r="30"
              fill="none"
              stroke="#F3C7BC"
              strokeWidth="10"
            />
            <circle
              cx="80"
              cy="50"
              r="30"
              fill="none"
              stroke="#D7141A"
              strokeWidth="10"
              strokeDasharray="130 190"
              transform="rotate(-90 80 50)"
            />
            <text
              x="80"
              y="56"
              textAnchor="middle"
              fontSize="16"
              fontWeight="900"
              fill="#1F2428"
              fontFamily="var(--f)"
            >
              {firstPrice ? bare(formatMoney(country, firstPrice * 0.8)) : ""}
            </text>
          </svg>
          <div className="t">
            <b>Find homes you can afford with Buy Ability</b>
            <span className="m">
              Answer 3 questions and every listing shows if it fits your budget,
              using today&apos;s {banks[0][2]} rate.
            </span>
          </div>
          <span className="btn line">Check my budget ›</span>
        </Link>

        <div className="duo">
          <div
            style={{ background: "linear-gradient(110deg,#FFE7C9,#BFE9F3)" }}
          >
            <b>Open houses this weekend</b>
            <span className="m">
              Homes in {city} you can walk into, no appointment
            </span>
            <br />
            <Link className="wb" href="/open-houses">
              Explore now ›
            </Link>
          </div>
          <div style={{ background: "#EAF2FB" }}>
            <b>Looking to sell or rent your home?</b>
            <span className="m">
              Get a free valuation and reach more buyers through a verified
              agent
            </span>
            <br />
            <Link className="wb" href="/sell">
              Get started ›
            </Link>
          </div>
        </div>

        <section className="sec">
          <div className="sh">
            <h2>Popular categories</h2>
          </div>
          <div className="cats">
            {CATEGORIES.map(([title, icon, links]) => (
              <div key={title}>
                <b>
                  <Icon name={icon} />
                  {title}
                </b>
                {links.map(([label, href]) => (
                  <Link key={label} href={href}>
                    <span>{label}</span>
                  </Link>
                ))}
                <Link href={links[0][1]}>
                  <span className="all">All in {title} →</span>
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="sec">
          <div className="sh">
            <div>
              <h2>Trending homes in {city}</h2>
              <p>Newest homes for sale on Basera</p>
            </div>
            <Link className="more" href="/search?purpose=sale">
              See all <Icon name="arrow" />
            </Link>
          </div>
          {error && (
            <p className="x-note" role="alert">
              {error}
            </p>
          )}
          {buys.length > 0 ? (
            <Rail list={buys.slice(0, 5)} now={now} tab="t" />
          ) : (
            !error && (
              <div className="x-empty box">
                <h2>No homes here yet</h2>
                <p>New listings show up here as soon as they go live.</p>
              </div>
            )
          )}
        </section>

        {rents.length > 0 && (
          <section className="sec">
            <div className="sh">
              <div>
                <h2>Homes for rent in {info.full}</h2>
                <p>Newest rentals on Basera</p>
              </div>
              <Link className="more" href="/search?purpose=rent">
                See all <Icon name="arrow" />
              </Link>
            </div>
            <Rail list={rents.slice(0, 5)} now={now} tab="r" />
          </section>
        )}

        <section className="sec">
          <div className="sh">
            <h2>Popular areas in {city}</h2>
          </div>
          <div className="mos">
            {areas.slice(0, 6).map(([area, , , kind], i) => (
              <Link
                key={area}
                href={`/search?q=${encodeURIComponent(area)}`}
                className={i === 0 ? "big" : i === 3 ? "wide" : undefined}
                style={{ display: "block" }}
              >
                <ArtSvg
                  seed={i * 11 + 3}
                  kind={kind === "apt" ? "Apartment" : "House"}
                  uid={`m${i}`}
                  night={i % 2 === 1}
                  viewBox={
                    i === 0
                      ? "110 0 180 250"
                      : i === 3
                        ? "0 50 400 160"
                        : "0 0 400 250"
                  }
                />
                <div>
                  <b>{area}</b>
                  {kind === "apt"
                    ? "Apartments"
                    : kind === "plot"
                      ? "Plots"
                      : "Villas and houses"}
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="sec">
          <div className="sh">
            <div>
              <h2>Home loans in {info.name}</h2>
              <p>Today&apos;s rates from partner banks. Sample figures.</p>
            </div>
            <Link className="more" href="/home-loans">
              Compare all <Icon name="arrow" />
            </Link>
          </div>
          <div className="rates">
            <div style={{ background: "var(--p)", color: "#fff", border: 0 }}>
              <b style={{ fontSize: 20 }}>Pay as little as</b>
              {buys[0] && (
                <>
                  <div
                    style={{ fontSize: 28, fontWeight: 900, margin: "6px 0" }}
                  >
                    {formatMoney(
                      country,
                      monthly(firstPrice, 20, banks[0][4], banks[0][5]),
                    )}{" "}
                    / mo
                  </div>
                  <span style={{ opacity: 0.9, fontSize: 13.5 }}>
                    on a {formatPrice(buys[0])} home with {market.loan.down}%
                    down
                  </span>
                </>
              )}
            </div>
            {banks.map(([short, color, name, product, rate]) => (
              <div key={name}>
                <div className="bk">
                  <i style={{ background: color }}>{short}</i>
                  {name}
                </div>
                <div className="rt">{rate}%</div>
                <span className="m" style={{ fontSize: 12.5 }}>
                  {product}
                </span>
              </div>
            ))}
          </div>
        </section>

        <div className="appb">
          <h3>
            Find amazing homes on the go.<span>Download the app now!</span>
          </h3>
          <div className="ap">
            <span>App Store</span>
            <span>Google Play</span>
            <span>AppGallery</span>
          </div>
        </div>
      </div>

      <div className="w x12">
        <section className="sec">
          <div className="sh">
            <div>
              <h2>Your property journey, step by step</h2>
              <p>Every stage has a tool. Click any step.</p>
            </div>
            <Link className="more" href="/how-it-works">
              See the full journey
              <Icon name="arrow" />
            </Link>
          </div>
          <div className="js7">
            {STEPS.map(([icon, title, text, href], i) => (
              <Link key={title} href={href}>
                <span className="n">{i + 1}</span>
                <i>
                  <Icon name={icon} />
                </i>
                <b>{title}</b>
                <small>{text}</small>
              </Link>
            ))}
          </div>
        </section>

        <section className="sec">
          <div className="sh">
            <div>
              <h2>Tools for every decision</h2>
              <p>Free, and no sign-up needed</p>
            </div>
          </div>
          <div className="tl7">
            {tools(country).map(([icon, title, text, href]) => (
              <Link key={title} href={href}>
                <i>
                  <Icon name={icon} />
                </i>
                <b>{title}</b>
                <small>{text}</small>
              </Link>
            ))}
          </div>
        </section>

        {trending.length > 0 && (
          <section className="sec">
            <div className="sh">
              <div>
                <h2>Trending {plural(market.areaWord)}</h2>
                <p>Where people are listing right now</p>
              </div>
              <Link className="more" href="/price-index">
                Price Index
                <Icon name="arrow" />
              </Link>
            </div>
            <div className="tn7">
              {trending.map((t, i) => (
                <Link
                  key={t.area}
                  href={`/search?q=${encodeURIComponent(t.area)}`}
                >
                  <div className="im">
                    <ListingPicture listing={t.first} uid={`n${i}`} />
                    <span>#{i + 1} trending</span>
                  </div>
                  <div className="bd">
                    <b>{t.area}</b>
                    <small>{t.city}</small>
                    <div className="sc7">
                      <span>
                        <Icon name="home" />
                        {t.count} {t.count === 1 ? "listing" : "listings"}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="sec">
          <div className="sp7">
            <div>
              <h2>We are here to help</h2>
              <p>
                Questions, a fake listing, or a problem with an agent? Our team
                replies within 2 hours.
              </p>
            </div>
            <Link href="/support?tab=contact">
              <i>
                <Icon name="phone" />
              </i>
              <b>UAN</b>
              <small>{info.phone}</small>
            </Link>
            <Link href="/support?tab=whatsapp">
              <i>
                <Icon name="chat" />
              </i>
              <b>WhatsApp</b>
              <small>Chat with support</small>
            </Link>
            <Link href="/help">
              <i>
                <Icon name="doc" />
              </i>
              <b>Help centre</b>
              <small>FAQs and guides</small>
            </Link>
            <Link href="/support?tab=complaint">
              <i>
                <Icon name="shield" />
              </i>
              <b>Complaint</b>
              <small>Track every ticket</small>
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="w">
          <section className="hero">
            <div className="hc">
              <h1>
                The best place to buy, rent or invest in a home in{" "}
                {COUNTRY_INFO[DEFAULT_COUNTRY].city}
              </h1>
            </div>
          </section>
        </div>
      }
    >
      <Home />
    </Suspense>
  );
}
