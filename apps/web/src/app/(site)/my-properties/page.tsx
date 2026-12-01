import Link from "next/link";
import { Suspense } from "react";

import { Band } from "@/components/layouts/Band";
import { COUNTRY_INFO } from "@/components/ui/Flag";
import { Icon, type IconName } from "@/components/ui/Icon";
import { getCountry } from "@/features/country/server";
import {
  ListingCell,
  StatusPill,
  TableBox,
} from "@/features/properties/components/ListingTable";
import { listingStatusAction } from "@/features/properties/server/actions";
import { myListings } from "@/features/properties/server/listings";
import type {
  Listing,
  ListingStatus,
} from "@/features/properties/types/listing";

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v) ?? "";

const TABS: [string, string, IconName][] = [
  ["overview", "Overview", "grid"],
  ["listings", "My listings", "home"],
  ["leads", "Leads", "chat"],
  ["boost", "Boost and plans", "trend"],
  ["rental", "Rental Manager", "key"],
  ["preview", "Coming soon", "eye"],
];

const DONE: Partial<Record<ListingStatus, string>> = {
  in_review: "Sent to the Basera team for review.",
  sold: "Marked as sold.",
  rented: "Marked as rented.",
};

function nextSteps(l: Listing): [ListingStatus, string][] {
  if (["draft", "rejected", "expired", "rented"].includes(l.status))
    return [["in_review", "Submit for review"]];
  if (l.status === "live")
    return [
      [
        l.purpose === "rent" ? "rented" : "sold",
        l.purpose === "rent" ? "Mark rented" : "Mark sold",
      ],
    ];
  return [];
}

function Actions({ listing, back }: { listing: Listing; back: string }) {
  return (
    <span className="x-st">
      <Link className="btn sm line" href={`/listings/${listing.id}`}>
        View
      </Link>
      <Link
        className="btn sm line"
        href={`/my-properties/photos/${listing.id}`}
      >
        Photos ({listing.photos.length})
      </Link>
      {nextSteps(listing).map(([status, label]) => (
        <form key={status} action={listingStatusAction}>
          <input type="hidden" name="id" value={listing.id} />
          <input type="hidden" name="status" value={status} />
          <input type="hidden" name="back" value={back} />
          <button className="btn sm soft" type="submit">
            {label}
          </button>
        </form>
      ))}
    </span>
  );
}

function Notice({ q }: { q: Params }) {
  const posted = one(q.posted);
  const draft = one(q.draft);
  const done = one(q.done) as ListingStatus;
  const error = one(q.error);
  const text = posted
    ? "Your ad was sent to the Basera team. It goes live as soon as it is checked."
    : draft
      ? "Your ad was saved as a draft. Submit it for review when you are ready."
      : DONE[done];
  if (error)
    return (
      <p
        className="x-note"
        role="alert"
        style={{ background: "#FDECEC", color: "#C21A24" }}
      >
        {error}
      </p>
    );
  return text ? (
    <p className="x-note" role="status">
      {text}
    </p>
  ) : null;
}

async function Dashboard({ searchParams }: { searchParams: Promise<Params> }) {
  const q = await searchParams;
  const tab = TABS.some(([t]) => t === one(q.tab)) ? one(q.tab) : "overview";
  const info = COUNTRY_INFO[await getCountry()];
  const result = await myListings();
  const mine = result.ok ? result.data : [];
  const count = (...s: ListingStatus[]) =>
    mine.filter((l) => s.includes(l.status)).length;
  const back = `/my-properties?tab=${tab}`;

  let body;
  if (tab === "overview") {
    body = (
      <>
        <div className="p7-kpi" style={{ marginTop: 0 }}>
          {(
            [
              ["Live", count("live")],
              ["In review", count("in_review")],
              ["Drafts", count("draft")],
              ["Rejected", count("rejected")],
              ["Sold or rented", count("sold", "rented")],
              ["All ads", mine.length],
            ] as [string, number][]
          ).map(([k, v]) => (
            <div key={k}>
              <small>{k}</small>
              <b>{v}</b>
            </div>
          ))}
        </div>
        <div className="x-g2" style={{ marginTop: 16 }}>
          <div className="box">
            <h3 style={{ fontSize: 19 }}>Latest ads</h3>
            {mine.length ? (
              <div className="x-list">
                {mine.slice(0, 4).map((l, i) => (
                  <div key={l.id}>
                    <ListingCell listing={l} uid={`o${i}`} />
                    <span style={{ marginLeft: "auto" }}>
                      <StatusPill status={l.status} />
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="m">You have not posted an ad yet.</p>
            )}
            <Link className="more" href="/my-properties?tab=listings">
              All my listings <Icon name="arrow" />
            </Link>
          </div>
          <div className="box">
            <h3 style={{ fontSize: 19 }}>Views and leads</h3>
            <p className="m">
              Views, saves, calls and WhatsApp leads for your ads will show here
              soon.
            </p>
            <Link className="btn" href="/sell">
              <Icon name="plus" />
              Post a free ad
            </Link>
          </div>
        </div>
      </>
    );
  } else if (tab === "listings") {
    body = (
      <>
        {mine.length ? (
          <TableBox>
            <table>
              <thead>
                <tr>
                  <th>Listing</th>
                  <th>Status</th>
                  <th>Posted</th>
                  <th className="r">Actions</th>
                </tr>
              </thead>
              <tbody>
                {mine.map((l, i) => (
                  <tr key={l.id}>
                    <td>
                      <ListingCell listing={l} uid={`l${i}`} />
                    </td>
                    <td>
                      <StatusPill status={l.status} />
                    </td>
                    <td>
                      {new Date(l.created_at).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="r">
                      <Actions listing={l} back={back} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableBox>
        ) : (
          <div className="x-empty box">
            <h2>No ads yet</h2>
            <p>Post your first property. It is free for owners.</p>
          </div>
        )}
        <Link className="btn" style={{ marginTop: 14 }} href="/sell">
          <Icon name="plus" />
          Post a free ad
        </Link>
      </>
    );
  } else {
    const name = TABS.find(([t]) => t === tab)?.[1] ?? "";
    body = (
      <div className="x-empty box">
        <h2>{name} is coming soon</h2>
        <p>We are building this part of My Properties next.</p>
      </div>
    );
  }

  return (
    <>
      <title>My Properties · Basera</title>
      <Band
        home={info.full}
        eyebrow="My Properties"
        title="Seller, landlord and agent dashboard"
        text="Manage ads, leads, boosts and tenants in one place."
        crumb="My Properties"
      />
      <div className="w x-acc">
        <nav className="x-menu" aria-label="My Properties">
          {TABS.map(([t, label, icon]) => (
            <Link
              key={t}
              href={`/my-properties?tab=${t}`}
              className={t === tab ? "on" : undefined}
            >
              <Icon name={icon} />
              {label}
              {t === "listings" && mine.length > 0 && <em>{mine.length}</em>}
            </Link>
          ))}
        </nav>
        <div>
          <Notice q={q} />
          {!result.ok && (
            <p className="x-note" role="alert">
              {result.problem.detail}
            </p>
          )}
          {body}
        </div>
      </div>
    </>
  );
}

export default function MyPropertiesPage({
  searchParams,
}: PageProps<"/my-properties">) {
  return (
    <Suspense
      fallback={
        <div className="w" style={{ padding: "40px 0" }}>
          Loading…
        </div>
      }
    >
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}
