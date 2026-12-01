import Link from "next/link";
import type { ReactNode } from "react";

import { Flag } from "@/components/ui/Flag";

import type { Listing, ListingStatus } from "../types/listing";
import { formatPrice } from "../utils/format";
import { ListingPicture } from "./ListingArt";

export const STATUS_LABEL: Record<
  ListingStatus,
  [label: string, pill: string]
> = {
  draft: ["Draft", ""],
  in_review: ["In review", "w"],
  live: ["Live", "ok"],
  rejected: ["Rejected", "err"],
  expired: ["Expired", ""],
  sold: ["Sold", "p"],
  rented: ["Rented", "p"],
};

export function StatusPill({ status }: { status: ListingStatus }) {
  const [label, pill] = STATUS_LABEL[status];
  return <span className={`x-pill ${pill}`}>{label}</span>;
}

/** Prototype table row picture + title + price (My Properties and Admin). */
export function ListingCell({
  listing,
  uid,
}: {
  listing: Listing;
  uid: string;
}) {
  return (
    <Link
      href={`/listings/${listing.id}`}
      className="x-row"
      style={{ gap: 10 }}
    >
      <div className="x-li-im" style={{ width: 80, height: 56, flex: "none" }}>
        <ListingPicture listing={listing} uid={uid} />
      </div>
      <div style={{ minWidth: 0 }}>
        <b>{listing.title}</b>
        <small className="m" style={{ display: "block" }}>
          <Flag country={listing.country} width={14} /> {listing.area_name},{" "}
          {listing.city} · {formatPrice(listing)}
        </small>
      </div>
    </Link>
  );
}

export function TableBox({ children }: { children: ReactNode }) {
  return (
    <div className="box" style={{ overflow: "auto", padding: "6px 20px" }}>
      {children}
    </div>
  );
}
