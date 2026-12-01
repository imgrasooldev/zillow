import Link from "next/link";

import type { Listing } from "../types/listing";
import { formatPrice, formatSize } from "../utils/format";
import styles from "./ListingCard.module.css";

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link href={`/listings/${listing.id}`} className={styles.card}>
      <div className={styles.image} aria-hidden="true">
        <span className={styles.badge}>{listing.purpose === "rent" ? "For rent" : "For sale"}</span>
      </div>
      <div className={styles.body}>
        <p className={styles.price}>{formatPrice(listing)}</p>
        <h3 className={styles.title}>{listing.title}</h3>
        <p className={styles.place}>
          {listing.area_name}, {listing.city}
        </p>
        <p className={styles.specs}>
          {listing.property_type !== "plot" && (
            <>
              <span>{listing.bedrooms} beds</span>
              <span>{listing.bathrooms} baths</span>
            </>
          )}
          <span>{formatSize(listing)}</span>
        </p>
      </div>
    </Link>
  );
}
