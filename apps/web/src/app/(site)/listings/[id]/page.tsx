import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type CSSProperties } from "react";

import { COUNTRY_INFO } from "@/components/ui/Flag";
import { Icon, type IconName } from "@/components/ui/Icon";
import {
  ListingArt,
  ListingPicture,
} from "@/features/properties/components/ListingArt";
import { ListingCard } from "@/features/properties/components/ListingCard";
import { PropertyActions } from "@/features/properties/components/PropertyActions";
import { TourBox } from "@/features/properties/components/TourBox";
import { MARKETS } from "@/features/properties/market";
import { StatusPill } from "@/features/properties/components/ListingTable";
import { getListingAsViewer } from "@/features/properties/server/listings";
import { searchListings } from "@/features/properties/services/listings";
import type { CountryCode, Listing } from "@/features/properties/types/listing";
import {
  daysListed,
  formatMoney,
  formatPerUnit,
  formatPrice,
  formatSize,
} from "@/features/properties/utils/format";
import { ApiError } from "@/lib/api-client";

const TYPE_NAME: Record<Listing["property_type"], string> = {
  apartment: "Apartment",
  villa: "Villa",
  house: "House",
  plot: "Plot",
  commercial: "Commercial",
};

const GALLERY = [
  { vb: "20 10 360 230" },
  { vb: "90 60 230 150" },
  { night: true },
  { vb: "0 110 250 140" },
  { vb: "200 60 200 150" },
];

const MEDIA: [IconName, string][] = [
  ["cube", "3D tour"],
  ["play", "Video"],
  ["doc", "Floor plan"],
  ["map", "Street view"],
  ["grid", "See all photos"],
];

async function load(id: string) {
  const result = await getListingAsViewer(id);
  if (!result.ok) {
    if ([404, 422].includes(result.problem.status)) notFound();
    throw new ApiError(result.problem);
  }
  const listing = result.data;
  let similar: Listing[] = [];
  try {
    const page = await searchListings({
      country: listing.country,
      purpose: listing.purpose,
      type: listing.property_type,
      limit: 4,
    });
    similar = page.items.filter((x) => x.id !== listing.id).slice(0, 3);
  } catch {
    similar = [];
  }
  return { listing, similar, now: Date.now() };
}

/** Sample monthly cost, same maths as the prototype (loan, tax, service charge, insurance). */
function monthlyCost(l: Listing) {
  const cc = l.country;
  const { down, rate, years } = MARKETS[cc].loan;
  const price = Number(l.price.amount);
  const loan = price * (1 - down / 100);
  const r = rate / 1200;
  const emi = (loan * r) / (1 - Math.pow(1 + r, -years * 12));
  const tax =
    cc === "us"
      ? (price * 0.011) / 12
      : cc === "pk"
        ? (price * 0.0035) / 12
        : 0;
  const svc =
    cc === "ae"
      ? (Number(l.size.sqft) * 16) / 12
      : cc === "sa"
        ? (Number(l.size.sqm) * 6) / 12
        : 0;
  const ins = cc === "us" ? 165 : (loan * 0.0035) / 12;
  const parts: [number, string, string][] = (
    [
      [
        emi,
        "#D7141A",
        cc === "sa" || cc === "pk" ? "Loan and profit" : "Loan and interest",
      ],
      [tax, "#F5A524", "Property tax"],
      [svc, "#A30E14", cc === "ae" ? "Service charge" : "Maintenance"],
      [ins, "#8C93A0", "Insurance"],
    ] as [number, string, string][]
  ).filter((p) => p[0] > 0);
  return {
    parts,
    total: parts.reduce((s, p) => s + p[0], 0),
    down,
    rate,
    years,
  };
}

function Donut({
  parts,
  total,
  country,
}: ReturnType<typeof monthlyCost> & { country: CountryCode }) {
  const arcs = parts.map(([v, color, label], i) => {
    const q = (v / total) * 100;
    const before = parts
      .slice(0, i)
      .reduce((sum, p) => sum + (p[0] / total) * 100, 0);
    return { q, color, label, off: 25 - before };
  });
  return (
    <svg viewBox="0 0 42 42" aria-hidden="true">
      <circle
        cx="21"
        cy="21"
        r="15.9"
        fill="none"
        stroke="#F5F6F7"
        strokeWidth="5"
      />
      {arcs.map(({ q, color, label, off }) => (
        <circle
          key={label}
          cx="21"
          cy="21"
          r="15.9"
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeDasharray={`${q} ${100 - q}`}
          strokeDashoffset={off}
        />
      ))}
      <text
        x="21"
        y="21"
        textAnchor="middle"
        fontSize="4"
        fontWeight="800"
        fill="#1F2428"
        fontFamily="var(--f)"
      >
        {formatMoney(country, total).replace(/^(AED|SAR) /, "")}
      </text>
      <text x="21" y="26" textAnchor="middle" fontSize="2.6" fill="#6A737B">
        per month
      </text>
    </svg>
  );
}

function nextDays(now: number) {
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date(now + (i + 1) * 86_400_000);
    return {
      label: d.toLocaleDateString("en-GB", { weekday: "short" }),
      day: d.getDate(),
    };
  });
}

/** Souk Red property page (prototype `pageProperty`), filled from the live listing. */
async function ListingDetail({
  params,
}: {
  params: PageProps<"/listings/[id]">["params"];
}) {
  const { listing: l, similar, now } = await load((await params).id);
  const cc = l.country;
  const info = COUNTRY_INFO[cc];
  const market = MARKETS[cc];
  const sale = l.purpose === "sale";
  const plot = l.property_type === "plot";
  const perUnit = formatPerUnit(l);
  const cost = sale ? monthlyCost(l) : null;
  const days = daysListed(l, now);
  const photoCount = l.photos.length;
  const listedOn = new Date(l.created_at).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const kind = TYPE_NAME[l.property_type];
  const banks = [...market.banks].sort((a, b) => a[4] - b[4]);

  const facts: [string, string][] = [
    ["Type", kind],
    ["Purpose", sale ? "For sale" : "For rent"],
    ["Price", formatPrice(l)],
    ...(plot
      ? []
      : ([
          ["Bedrooms", String(l.bedrooms)],
          ["Bathrooms", String(l.bathrooms)],
        ] as [string, string][])),
    [cc === "pk" ? "Plot size" : "Size", formatSize(l)],
    ...(perUnit ? ([["Price per unit", perUnit]] as [string, string][]) : []),
    ["Listed on", listedOn],
    ["Listing ID", l.id.slice(0, 8).toUpperCase()],
  ];

  const tabs: [string, string][] = [
    ["Overview", "#overview"],
    ["Facts and features", "#facts"],
    ...(cost ? ([["Monthly cost", "#cost"]] as [string, string][]) : []),
    ["History", "#history"],
    ["Similar homes", "#similar"],
  ];

  return (
    <div className="w prop">
      <title>{`${l.title} · Basera`}</title>
      <div className="crumb">
        <Link href="/">{info.full}</Link>›
        <Link
          href={`/search?purpose=${l.purpose}&city=${encodeURIComponent(l.city)}`}
        >
          {l.city}
        </Link>
        ›
        <Link
          href={`/search?purpose=${l.purpose}&q=${encodeURIComponent(l.area_name)}`}
        >
          {l.area_name}
        </Link>
        ›<span>{l.title}</span>
      </div>

      {l.status !== "live" && (
        <p className="x-note" role="status" style={{ marginTop: 0 }}>
          <StatusPill status={l.status} /> Only you and the Basera team can see
          this ad until it is live.{" "}
          <Link href="/my-properties?tab=listings" style={{ fontWeight: 800 }}>
            My Properties
          </Link>
        </p>
      )}
      <div className={photoCount ? `gal g${Math.min(photoCount, 5)}` : "gal"}>
        {photoCount
          ? l.photos.slice(0, 5).map((p, i) => (
              <div className="gp" key={p.id}>
                <ListingPicture
                  listing={l}
                  uid={`g${i}`}
                  index={i}
                  full={i === 0}
                />
              </div>
            ))
          : GALLERY.map((o, i) => (
              <div className="gp" key={i}>
                <ListingArt
                  listing={l}
                  uid={`g${i}`}
                  night={o.night}
                  viewBox={o.vb}
                />
              </div>
            ))}
        <div className="gb">
          {MEDIA.slice(0, photoCount ? 4 : 5).map(([icon, label]) => (
            <span key={label} title="Coming soon">
              <Icon name={icon} />
              {label}
            </span>
          ))}
          {photoCount > 0 && (
            <a href="#photos">
              <span>
                <Icon name="grid" />
                See all {photoCount} {photoCount === 1 ? "photo" : "photos"}
              </span>
            </a>
          )}
        </div>
      </div>

      <div className="pp">
        <div>
          <div className="ph" id="overview">
            <div>
              <div className="pr2">{formatPrice(l)}</div>
              <div className="st">
                {!plot && (
                  <>
                    <div>
                      <b>{l.bedrooms}</b>
                      <small>Beds</small>
                    </div>
                    <div>
                      <b>{l.bathrooms}</b>
                      <small>Baths</small>
                    </div>
                  </>
                )}
                <div>
                  <b>{formatSize(l)}</b>
                  <small>{cc === "pk" ? "Plot size" : "Built-up area"}</small>
                </div>
                {perUnit && (
                  <div>
                    <b>{perUnit.replace(/ \/.*/, "")}</b>
                    <small>Per {perUnit.replace(/.* \/ /, "")}</small>
                  </div>
                )}
              </div>
              <div style={{ marginTop: 10, fontWeight: 700 }}>{l.title}</div>
              <div className="m">
                <Icon name="pin" /> {l.area_name}, {l.city}, {info.full}
              </div>
            </div>
            <PropertyActions title={l.title} />
          </div>

          <div className="est">
            {cost && (
              <span>
                Est. payment <b>{formatMoney(cc, cost.total)} / mo</b>
              </span>
            )}
            <span>
              <b>{days}</b> {days === 1 ? "day" : "days"} on Basera
            </span>
            <span>
              Listed <b>{listedOn}</b>
            </span>
          </div>

          <nav className="tabs" aria-label="Sections">
            {tabs.map(([label, href], i) => (
              <a key={label} href={href}>
                <span className={i === 0 ? "on" : undefined}>{label}</span>
              </a>
            ))}
          </nav>

          <section className="blk">
            <h2>What is special</h2>
            <p style={{ margin: 0, maxWidth: "72ch" }}>
              {plot
                ? `A ${formatSize(l)} plot in ${l.area_name}, ${l.city}, ${sale ? "for sale" : "for rent"}.`
                : `A ${l.bedrooms}-bedroom ${kind.toLowerCase()} with ${l.bathrooms} ${
                    l.bathrooms === 1 ? "bathroom" : "bathrooms"
                  } and ${formatSize(l)} in ${l.area_name}, ${l.city}, ${sale ? "for sale" : "for rent"}.`}
            </p>
            <div className="am">
              <span className="chip">{kind}</span>
              <span className="chip">{sale ? "For sale" : "For rent"}</span>
              {!plot && <span className="chip">{l.bedrooms} beds</span>}
              {!plot && <span className="chip">{l.bathrooms} baths</span>}
              <span className="chip">{formatSize(l)}</span>
            </div>
          </section>

          {photoCount > 0 && (
            <section className="blk" id="photos">
              <h2>Photos</h2>
              <div className="pgrid">
                {l.photos.map((p, i) => (
                  <a key={p.id} href={p.url} target="_blank" rel="noopener">
                    <ListingPicture listing={l} uid={`p${i}`} index={i} />
                  </a>
                ))}
              </div>
            </section>
          )}

          <section className="blk" id="facts">
            <h2>Facts and features</h2>
            <div className="ff">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <small>{k}</small>
                  <b>{v}</b>
                </div>
              ))}
            </div>
          </section>

          {cost && (
            <section className="blk" id="cost">
              <div className="box">
                <div className="ey">Monthly cost</div>
                <div
                  style={{
                    font: "var(--fhw) 30px var(--fh)",
                    margin: "4px 0 12px",
                  }}
                >
                  {formatMoney(cc, cost.total)} / mo
                </div>
                <div className="dn">
                  <Donut {...cost} country={cc} />
                  <div className="lg">
                    {cost.parts.map(([v, color, label]) => (
                      <div key={label}>
                        <i style={{ background: color }} />
                        {label}
                        <b>{formatMoney(cc, v)}</b>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="m" style={{ fontSize: 13, marginTop: 12 }}>
                  {cost.down}% down · {cost.rate}% · {cost.years} years · sample
                  figures, not an offer
                </div>
              </div>
            </section>
          )}

          <section className="blk" id="history">
            <h2>Price history</h2>
            <div className="box" style={{ padding: "6px 20px" }}>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Event</th>
                    <th className="r">Price</th>
                    <th className="r">Change</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{listedOn}</td>
                    <td>{sale ? "Listed for sale" : "Listed for rent"}</td>
                    <td className="r">
                      <b>{formatPrice(l)}</b>
                    </td>
                    <td className="r">—</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="blk">
            <div className="trust">
              <span
                className="qr"
                style={{
                  display: "grid",
                  placeItems: "center",
                  color: "var(--p)",
                }}
              >
                <Icon name="shield" />
              </span>
              <div>
                <b style={{ fontSize: 17 }}>Checked before it went live</b>
                <p className="m" style={{ margin: "4px 0 0" }}>
                  Every Basera listing is reviewed by our team before it is
                  shown. Spotted a problem?{" "}
                  <Link
                    href="/support?tab=complaint"
                    style={{ color: "var(--p)", fontWeight: 800 }}
                  >
                    Report this listing
                  </Link>
                </p>
              </div>
            </div>
          </section>

          {similar.length > 0 && (
            <section className="blk" id="similar">
              <div className="sh" style={{ marginBottom: 14 }}>
                <h2 style={{ fontSize: 24 }}>Similar homes nearby</h2>
                <Link
                  className="more"
                  href={`/search?purpose=${l.purpose}&type=${l.property_type}`}
                >
                  See all <Icon name="arrow" />
                </Link>
              </div>
              <div className="res3">
                {similar.map((x, i) => (
                  <ListingCard
                    key={x.id}
                    listing={x}
                    uid={`r${i}`}
                    footRight={`${daysListed(x, now)}d on Basera`}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="rail">
          <TourBox days={nextDays(now)} />
          <div className="box">
            <b style={{ fontSize: 18 }}>Contact the advertiser</b>
            <div className="ctc">
              {(
                [
                  ["phone", "Call", "btn line", undefined],
                  [
                    "wa",
                    "WhatsApp",
                    "btn",
                    { background: "#25D366", color: "#fff" },
                  ],
                  ["mail", "Email", "btn line", undefined],
                ] as [IconName, string, string, CSSProperties | undefined][]
              ).map(([icon, label, cls, style]) => (
                <span
                  key={label}
                  className={cls}
                  style={style}
                  title="Coming soon"
                >
                  <Icon name={icon} />
                  {label}
                </span>
              ))}
            </div>
            <div className="m" style={{ fontSize: 12.5, marginTop: 10 }}>
              Calling and messaging advertisers from Basera is coming soon. Your
              number is never passed to anyone else.
            </div>
          </div>
          {sale && (
            <div
              className="box"
              style={{ background: "var(--soft)", boxShadow: "none" }}
            >
              <b>Can you afford it?</b>
              <div
                className="m"
                style={{ fontSize: 13.5, margin: "4px 0 12px" }}
              >
                Get pre-qualified with {banks[0][2]} in 3 minutes.
              </div>
              <Link className="btn ink w100" href="/home-loans">
                <Icon name="bank" />
                Check my Buy Ability
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function ListingPage({ params }: PageProps<"/listings/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="w prop">
          <div className="crumb">Loading…</div>
        </div>
      }
    >
      <ListingDetail params={params} />
    </Suspense>
  );
}
