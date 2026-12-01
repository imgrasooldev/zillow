import Link from "next/link";
import { Suspense } from "react";

import { COUNTRY_INFO } from "@/components/ui/Flag";
import { Icon, type IconName } from "@/components/ui/Icon";
import { getCountry } from "@/features/country/server";
import { AutoSubmitForm } from "@/features/properties/components/AutoSubmitForm";
import { ListingPicture } from "@/features/properties/components/ListingArt";
import { ListingCard } from "@/features/properties/components/ListingCard";
import {
  SearchMap,
  pinPoint,
} from "@/features/properties/components/SearchMap";
import { MARKETS, areasOf, priceSteps } from "@/features/properties/market";
import { searchListings } from "@/features/properties/services/listings";
import type {
  CountryCode,
  Listing,
  ListingPage,
  ListingSort,
  PropertyType,
} from "@/features/properties/types/listing";
import {
  daysListed,
  formatMoney,
  formatPrice,
  formatSize,
} from "@/features/properties/utils/format";

type Params = Record<string, string | string[] | undefined>;

const TYPES: PropertyType[] = [
  "apartment",
  "villa",
  "house",
  "plot",
  "commercial",
];
const SORTS: Record<string, ListingSort> = {
  new: "newest",
  low: "price_asc",
  high: "price_desc",
};
const MAP_TOOLS: [IconName, string][] = [
  ["draw", "Draw area"],
  ["trend", "Price heat"],
  ["car", "Commute"],
  ["school", "Schools"],
];

const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v) ?? "";

/** Read the query string the same way the prototype does (`purpose`, `type`, `city`, `q`, `max`, `beds`, `sort`, `view`). */
function readQuery(params: Params) {
  const mode = one(params.mode);
  const purpose =
    one(params.purpose) === "rent" || mode === "rent" ? "rent" : "sale";
  let type = one(params.type) as PropertyType | "";
  if (!type && (mode === "plot" || mode === "commercial")) type = mode;
  if (!TYPES.includes(type as PropertyType)) type = "";
  const num = (v: string) => (/^\d+(\.\d+)?$/.test(v) ? v : "");
  const sort = SORTS[one(params.sort)] ? one(params.sort) : "new";
  return {
    purpose,
    type,
    city: one(params.city),
    q: one(params.q).trim(),
    max: num(one(params.max)),
    beds: num(one(params.beds)),
    sort,
    view: one(params.view) === "list" ? "list" : "map",
    cursor: one(params.cursor),
  } as const;
}

type Query = ReturnType<typeof readQuery>;

function heading(q: Query, country: CountryCode): string {
  const kind =
    q.type === "commercial"
      ? "Commercial property"
      : q.type === "plot"
        ? "Plots"
        : q.type === "villa"
          ? "Villas"
          : q.type === "apartment"
            ? "Apartments"
            : q.type === "house"
              ? "Houses"
              : "Homes";
  const where = q.city || q.q || COUNTRY_INFO[country].full;
  return `${kind} ${q.purpose === "rent" ? "for rent" : "for sale"} in ${where}`;
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

function Select({
  name,
  value,
  options,
  label,
}: {
  name: string;
  value: string;
  options: [string, string][];
  label: string;
}) {
  return (
    <select name={name} defaultValue={value} aria-label={label}>
      {options.map(([v, text]) => (
        <option key={v} value={v}>
          {text}
        </option>
      ))}
    </select>
  );
}

function MapPanel({
  country,
  results,
}: {
  country: CountryCode;
  results: Listing[];
}) {
  const active = results[1] ?? results[0];
  const pin = active && pinPoint(active);
  return (
    <div
      className="mp"
      style={{
        position: "sticky",
        top: 12,
        height: "min(860px,calc(100vh - 24px))",
      }}
    >
      <SearchMap country={country} listings={results} activeId={active?.id} />
      <div className="mt">
        {MAP_TOOLS.map(([icon, label], i) => (
          <span
            key={label}
            className={i === 0 ? "on" : undefined}
            title="Coming soon"
          >
            <Icon name={icon} />
            {label}
          </span>
        ))}
      </div>
      {active && pin && (
        <Link href={`/listings/${active.id}`}>
          <div
            className="pop"
            style={{
              left: `${Math.min(58, pin.x / 10 - 12)}%`,
              top: `${Math.min(40, pin.y / 14 + 8)}%`,
            }}
          >
            <div className="im">
              <ListingPicture listing={active} uid="pop" />
            </div>
            <div className="b">
              <b>{formatPrice(active)}</b>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                {active.title}
              </div>
              <div className="m" style={{ fontSize: 13 }}>
                {active.property_type === "plot"
                  ? formatSize(active)
                  : `${active.bedrooms} beds · ${active.bathrooms} baths · ${formatSize(active)}`}
              </div>
            </div>
          </div>
        </Link>
      )}
      <div className="lgd">
        <span>
          <i style={{ background: "var(--p)" }} />
          Selected
        </span>
      </div>
      <div className="zm" aria-hidden="true">
        <span>+</span>
        <span>−</span>
      </div>
    </div>
  );
}

async function load(country: CountryCode, q: Query) {
  let page: ListingPage = { items: [], next_cursor: null };
  let error: string | null = null;
  try {
    page = await searchListings({
      country,
      purpose: q.purpose,
      type: q.type || undefined,
      city: q.city || undefined,
      q: q.q.length >= 2 ? q.q : undefined,
      max_price: q.max ? Number(q.max) : undefined,
      min_bedrooms: q.beds ? Number(q.beds) : undefined,
      sort: SORTS[q.sort],
      cursor: q.cursor || undefined,
    });
  } catch {
    error = "Listings could not be loaded. Please try again soon.";
  }
  return { page, error, now: Date.now() };
}

async function Results({ searchParams }: { searchParams: Promise<Params> }) {
  const country = await getCountry();
  const info = COUNTRY_INFO[country];
  const market = MARKETS[country];
  const q = readQuery(await searchParams);
  const rent = q.purpose === "rent";

  const { page, error, now } = await load(country, q);
  const r = page.items;
  const prices = r.map((l) => Number(l.price.amount));
  const count = `${r.length}${page.next_cursor ? "+" : ""}`;

  const setq = (changes: Record<string, string>) => {
    const next = new URLSearchParams();
    const merged: Record<string, string> = { ...q, cursor: "", ...changes };
    for (const [k, v] of Object.entries(merged)) {
      if (v && !(k === "sort" && v === "new") && !(k === "view" && v === "map"))
        next.set(k, v);
    }
    return `/search?${next.toString()}`;
  };

  const results = r.length ? (
    <div
      className="res"
      style={
        q.view === "list" ? { gridTemplateColumns: "repeat(3,1fr)" } : undefined
      }
    >
      {r.map((l, i) => (
        <ListingCard
          key={l.id}
          listing={l}
          uid={`s${i}`}
          footRight={`${daysListed(l, now)} ${daysListed(l, now) === 1 ? "day" : "days"} on Basera`}
        />
      ))}
    </div>
  ) : (
    <div className="x-empty box">
      <h2>{error ? "Something went wrong" : "No homes match yet"}</h2>
      <p>
        {error ??
          `Try a wider price range or another ${market.areaWord}. We can also alert you when one is listed.`}
      </p>
      <Link className="btn" href={`/search?purpose=${q.purpose}`}>
        Clear filters
      </Link>
    </div>
  );

  const more = page.next_cursor && (
    <div style={{ textAlign: "center", marginTop: 18 }}>
      <Link className="btn line" href={setq({ cursor: page.next_cursor })}>
        Next page
        <Icon name="arrow" />
      </Link>
    </div>
  );

  return (
    <div className="w">
      <title>{`${heading(q, country)} · Basera`}</title>
      <div className="tb">
        <div>
          <div className="crumb">
            <Link href="/">{info.full}</Link>›
            <span>{q.city || "All cities"}</span>›
            <span>{rent ? "For rent" : "For sale"}</span>
          </div>
          <h1>{heading(q, country)}</h1>
          <div className="m" style={{ marginTop: 4 }}>
            {count} results · {info.trust}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link className="btn line sm" href="/account/searches">
            <Icon name="bell" />
            Save search
          </Link>
          <div className="seg">
            <Link href={setq({ view: "list" })}>
              <span className={q.view === "list" ? "on" : undefined}>
                <Icon name="grid" />
                Grid
              </span>
            </Link>
            <Link href={setq({ view: "map" })}>
              <span className={q.view === "map" ? "on" : undefined}>
                <Icon name="map" />
                Map
              </span>
            </Link>
          </div>
        </div>
      </div>

      <AutoSubmitForm className="x-fbar" action="/search" role="search">
        <div className="seg">
          <Link href={setq({ purpose: "sale", max: "" })}>
            <span className={rent ? undefined : "on"}>Buy</span>
          </Link>
          <Link href={setq({ purpose: "rent", max: "" })}>
            <span className={rent ? "on" : undefined}>Rent</span>
          </Link>
          <Link href="/market?tab=sold">
            <span>Sold</span>
          </Link>
        </div>
        <input type="hidden" name="purpose" value={q.purpose} />
        {q.view === "list" && <input type="hidden" name="view" value="list" />}
        <input
          name="q"
          defaultValue={q.q}
          placeholder={`${market.areaWord[0].toUpperCase()}${market.areaWord.slice(1)}, city or building`}
          list="areas"
          aria-label="Search"
        />
        <datalist id="areas">
          {areasOf(country).map((a) => (
            <option key={a.area} value={a.area} />
          ))}
        </datalist>
        <Select
          name="city"
          label="City"
          value={q.city}
          options={[
            ["", "All cities"],
            ...Object.keys(market.cities).map((c): [string, string] => [c, c]),
          ]}
        />
        <Select
          name="type"
          label="Type"
          value={q.type}
          options={[
            ["", "All types"],
            ["apartment", "Apartments"],
            [
              "villa",
              country === "pk" || country === "us"
                ? "Villas"
                : "Villas and townhouses",
            ],
            ["house", "Houses"],
            ["plot", "Plots"],
            ["commercial", "Commercial"],
          ]}
        />
        <Select
          name="max"
          label="Max price"
          value={q.max}
          options={[
            ["", "Any price"],
            ...priceSteps(country, rent).map((p): [string, string] => [
              String(p),
              `Up to ${formatMoney(country, p)}`,
            ]),
          ]}
        />
        <Select
          name="beds"
          label="Bedrooms"
          value={q.beds}
          options={[
            ["", "Any beds"],
            ["1", "1+ beds"],
            ["2", "2+ beds"],
            ["3", "3+ beds"],
            ["4", "4+ beds"],
          ]}
        />
        <span style={{ marginLeft: "auto" }} />
        <Select
          name="sort"
          label="Sort"
          value={q.sort}
          options={[
            ["new", "Sort: Newest"],
            ["low", "Price: low to high"],
            ["high", "Price: high to low"],
          ]}
        />
      </AutoSubmitForm>

      <div className="ft2">
        {[
          country === "ae"
            ? "DLD verified"
            : country === "sa"
              ? "REGA licensed"
              : "Verified",
          "Price cut",
          "3D tour",
          "Owner listed",
          "Off-plan only",
        ].map((label) => (
          <span
            key={label}
            className="chip"
            title="Coming soon"
            aria-disabled="true"
          >
            {label}
          </span>
        ))}
        <span className="chip" title="Coming soon" aria-disabled="true">
          <Icon name="spark" />
          Ask AI to refine
        </span>
      </div>

      <div className="snap">
        <div>
          <small>Median asking price</small>
          <b>{r.length ? formatMoney(country, median(prices)) : "–"}</b>
        </div>
        <div>
          <small>Results</small>
          <b>{count}</b>
        </div>
        <div>
          <small>Lowest price</small>
          <b>{r.length ? formatMoney(country, Math.min(...prices)) : "–"}</b>
        </div>
        <div>
          <small>Highest price</small>
          <b>{r.length ? formatMoney(country, Math.max(...prices)) : "–"}</b>
        </div>
        <div>
          <small>Avg. days on market</small>
          <b>
            {r.length
              ? Math.round(
                  r.reduce((s, l) => s + daysListed(l, now), 0) / r.length,
                )
              : 0}
          </b>
        </div>
      </div>

      {q.view === "list" ? (
        <div>
          {results}
          {more}
        </div>
      ) : (
        <div className="lay">
          <div>
            <div className="rh">
              <b>
                Showing {r.length} {r.length === 1 ? "home" : "homes"}
              </b>
            </div>
            {results}
            {more}
            <div className="alert">
              <div>
                <b>Get new homes like these first</b>
                <span className="m" style={{ fontSize: 14 }}>
                  We will alert you the moment a match is listed or a price
                  drops.
                </span>
              </div>
              <Link className="btn sm" href="/account/alerts">
                <Icon name="bell" />
                Turn on alerts
              </Link>
            </div>
          </div>
          <MapPanel country={country} results={r} />
        </div>
      )}
    </div>
  );
}

/** Search results with filters and the map (prototype `pageSearch`). */
export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Suspense
      fallback={
        <div className="w">
          <div className="tb">
            <h1>Searching…</h1>
          </div>
        </div>
      }
    >
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
