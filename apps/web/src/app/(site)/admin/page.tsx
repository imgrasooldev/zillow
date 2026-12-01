import Link from "next/link";
import { Suspense } from "react";

import { Band } from "@/components/layouts/Band";
import { COUNTRY_INFO } from "@/components/ui/Flag";
import { Icon, type IconName } from "@/components/ui/Icon";
import { getCurrentUser } from "@/features/auth/server/session";
import { getCountry } from "@/features/country/server";
import {
  ListingCell,
  TableBox,
} from "@/features/properties/components/ListingTable";
import { listingStatusAction } from "@/features/properties/server/actions";
import { reviewQueue } from "@/features/properties/server/listings";

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v) ?? "";

const TABS: [string, string, IconName][] = [
  ["verify", "Listing verification", "shield"],
  ["reports", "Reported ads", "bell"],
  ["agents", "Agent verification", "user"],
  ["complaints", "Complaints", "chat"],
  ["stats", "Platform stats", "trend"],
];

const REFERENCE: Record<string, string> = {
  ae: "DLD permit",
  sa: "REGA licence",
  pk: "Plot no.",
  us: "MLS no.",
};

async function Admin({ searchParams }: { searchParams: Promise<Params> }) {
  const q = await searchParams;
  const tab = TABS.some(([t]) => t === one(q.tab)) ? one(q.tab) : "verify";
  const info = COUNTRY_INFO[await getCountry()];
  const user = await getCurrentUser();
  const band = (
    <Band
      home={info.full}
      eyebrow="Admin"
      title="Basera admin"
      text="Approve listings, handle reports and verify agents."
      crumb="Admin"
    />
  );

  if (!user?.roles.includes("admin")) {
    return (
      <>
        {band}
        <div className="w">
          <div className="x-empty box" style={{ marginTop: 28 }}>
            <h2>Admins only</h2>
            <p>
              This page is for the Basera team. Sign in with an admin account.
            </p>
          </div>
        </div>
      </>
    );
  }

  const queue = tab === "verify" ? await reviewQueue() : null;
  const items = queue?.ok ? queue.data : [];
  const back = `/admin?tab=${tab}`;
  const done = one(q.done);
  const error = one(q.error);

  let body;
  if (tab === "verify") {
    body = items.length ? (
      <TableBox>
        <table>
          <thead>
            <tr>
              <th>Listing</th>
              <th>Sent for review</th>
              <th>Checks</th>
              <th className="r">Decision</th>
            </tr>
          </thead>
          <tbody>
            {items.map((l, i) => (
              <tr key={l.id}>
                <td>
                  <ListingCell listing={l} uid={`v${i}`} />
                </td>
                <td>
                  {new Date(l.updated_at).toLocaleString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </td>
                <td>
                  Photos{" "}
                  <span
                    className={`x-pill ${l.photos.length >= 5 ? "ok" : "w"}`}
                  >
                    {l.photos.length}
                  </span>{" "}
                  · {REFERENCE[l.country]}{" "}
                  {l.reference ? (
                    <span className="x-pill ok">{l.reference}</span>
                  ) : (
                    <span className="x-pill w">Missing</span>
                  )}
                </td>
                <td className="r">
                  <span className="x-st">
                    {(
                      [
                        ["live", "Approve", "btn sm"],
                        ["rejected", "Reject", "btn sm line"],
                      ] as const
                    ).map(([status, label, cls]) => (
                      <form key={status} action={listingStatusAction}>
                        <input type="hidden" name="id" value={l.id} />
                        <input type="hidden" name="status" value={status} />
                        <input type="hidden" name="back" value={back} />
                        <button className={cls} type="submit">
                          {label}
                        </button>
                      </form>
                    ))}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableBox>
    ) : (
      <div className="x-empty box">
        <h2>All caught up</h2>
        <p>No listings are waiting for review.</p>
      </div>
    );
  } else {
    const name = TABS.find(([t]) => t === tab)?.[1] ?? "";
    body = (
      <div className="x-empty box">
        <h2>{name} is coming soon</h2>
        <p>Listing verification works now. This tool comes next.</p>
      </div>
    );
  }

  return (
    <>
      <title>Admin · Basera</title>
      {band}
      <div className="w x-acc">
        <nav className="x-menu" aria-label="Admin">
          {TABS.map(([t, label, icon]) => (
            <Link
              key={t}
              href={`/admin?tab=${t}`}
              className={t === tab ? "on" : undefined}
            >
              <Icon name={icon} />
              {label}
              {t === "verify" && items.length > 0 && <em>{items.length}</em>}
            </Link>
          ))}
        </nav>
        <div>
          {done && (
            <p className="x-note" role="status">
              {done === "live"
                ? "Approved. The listing is live."
                : "Rejected. The poster can fix and resend it."}
            </p>
          )}
          {error && (
            <p
              className="x-note"
              role="alert"
              style={{ background: "#FDECEC", color: "#C21A24" }}
            >
              {error}
            </p>
          )}
          {queue && !queue.ok && (
            <p className="x-note" role="alert">
              {queue.problem.detail}
            </p>
          )}
          {body}
        </div>
      </div>
    </>
  );
}

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense
      fallback={
        <div className="w" style={{ padding: "40px 0" }}>
          Loading…
        </div>
      }
    >
      <Admin searchParams={searchParams} />
    </Suspense>
  );
}
