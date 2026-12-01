import { artMarkup, seedOf, type ArtKind } from "../art/listingArt";
import type { Listing } from "../types/listing";

export function artKind(listing: Pick<Listing, "property_type">): ArtKind {
  if (listing.property_type === "plot") return "Plot";
  if (
    listing.property_type === "apartment" ||
    listing.property_type === "commercial"
  )
    return "Apartment";
  return "House";
}

/** The prototype's `art()` picture for any seed (used where there is no listing, e.g. area tiles). */
export function ArtSvg({
  seed,
  kind,
  uid,
  night,
  viewBox = "0 0 400 250",
}: {
  seed: number;
  kind: ArtKind;
  /** Unique on the page, so gradient ids do not clash. */
  uid: string;
  night?: boolean;
  viewBox?: string;
}) {
  return (
    <svg
      className="art"
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      dangerouslySetInnerHTML={{
        __html: artMarkup(seed, kind, `a${uid}`, { night }),
      }}
    />
  );
}

/** The prototype's drawn picture of a home (stands in until listings have photos). */
export function ListingArt({
  listing,
  uid,
  night,
  viewBox,
}: {
  listing: Pick<Listing, "id" | "property_type">;
  uid: string;
  night?: boolean;
  viewBox?: string;
}) {
  return (
    <ArtSvg
      seed={seedOf(listing.id)}
      kind={artKind(listing)}
      uid={uid}
      night={night}
      viewBox={viewBox}
    />
  );
}

/**
 * The listing's own photo when it has one (thumbnail by default), otherwise the drawing.
 * Photos come from our storage / CDN as WebP, already resized, so a plain <img> is enough.
 */
export function ListingPicture({
  listing,
  uid,
  index = 0,
  full = false,
  night,
  viewBox,
}: {
  listing: Pick<Listing, "id" | "property_type" | "photos" | "title">;
  uid: string;
  index?: number;
  full?: boolean;
  night?: boolean;
  viewBox?: string;
}) {
  const photo = listing.photos?.[index];
  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP from our media storage
      <img
        className="art"
        src={full ? photo.url : photo.thumb_url}
        alt={index === 0 ? listing.title : ""}
        loading={full ? "eager" : "lazy"}
        decoding="async"
      />
    );
  }
  return (
    <ListingArt listing={listing} uid={uid} night={night} viewBox={viewBox} />
  );
}
