import Link from "next/link";

import { Icon } from "@/components/ui/Icon";

import type { Listing } from "../types/listing";
import { formatPerUnit, formatPrice, formatSize } from "../utils/format";
import { ListingPicture } from "./ListingArt";

/** Prototype listing card (`card()` in core/ui.js plus the Cobalt "Compare" tag). */
export function ListingCard({
  listing,
  uid,
  footRight,
  priceLabel,
}: {
  listing: Listing;
  uid: string;
  footRight?: string;
  /** Shown instead of the price (the Post Ad preview before a price is typed). */
  priceLabel?: string;
}) {
  const perUnit = priceLabel ? "" : formatPerUnit(listing);
  return (
    <Link className="cardlink" href={`/listings/${listing.id}`}>
      <div className="card">
        <div className="im">
          <ListingPicture listing={listing} uid={uid} />
          <div className="bdgs" />
          <span className="hrt" title="Saving homes is coming soon">
            <Icon name="heart" />
          </span>
          <span className="cmp7" title="Compare is coming soon">
            ⇄ Compare
          </span>
        </div>
        <div className="bd">
          <div className="pr">
            <b>{priceLabel ?? formatPrice(listing)}</b>
            {perUnit && <span>{perUnit}</span>}
          </div>
          <div className="ti">{listing.title}</div>
          <div className="ar">
            <Icon name="pin" />
            {listing.area_name}, {listing.city}
          </div>
          <div className="sp">
            {listing.property_type === "plot" ? (
              <span>
                <Icon name="area" />
                {formatSize(listing)}
              </span>
            ) : (
              <>
                <span>
                  <Icon name="bed" />
                  {listing.bedrooms}
                </span>
                <span>
                  <Icon name="bath" />
                  {listing.bathrooms}
                </span>
                <span>
                  <Icon name="area" />
                  {formatSize(listing)}
                </span>
              </>
            )}
          </div>
          <div className="cf">
            <span className="ag">
              {listing.purpose === "rent" ? "For rent" : "For sale"}
            </span>
            <span>{footRight ?? ""}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
