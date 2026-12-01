import { notFound } from "next/navigation";
import { Suspense } from "react";

import { getListing } from "@/features/properties/services/listings";
import type { Listing } from "@/features/properties/types/listing";
import { formatPrice, formatSize } from "@/features/properties/utils/format";
import { ApiError } from "@/lib/api-client";

async function load(id: string): Promise<Listing> {
  try {
    return await getListing(id);
  } catch (e) {
    if (e instanceof ApiError && e.problem.status === 404) notFound();
    throw e;
  }
}

async function ListingDetail({
  params,
}: {
  params: PageProps<"/listings/[id]">["params"];
}) {
  const listing = await load((await params).id);
  return (
    <article style={{ marginTop: 28 }}>
      <title>{`${listing.title} · Basera`}</title>
      <p style={{ color: "var(--muted)", margin: 0 }}>
        {listing.area_name}, {listing.city}
      </p>
      <h1 style={{ margin: "6px 0" }}>{listing.title}</h1>
      <p
        style={{
          font: "700 30px var(--font-heading)",
          color: "var(--primary)",
          margin: "8px 0",
        }}
      >
        {formatPrice(listing)}
      </p>
      <p style={{ fontWeight: 700 }}>
        {listing.property_type !== "plot" &&
          `${listing.bedrooms} beds · ${listing.bathrooms} baths · `}
        {formatSize(listing)}
      </p>
    </article>
  );
}

export default function ListingPage({ params }: PageProps<"/listings/[id]">) {
  return (
    <div className="w">
      <Suspense fallback={<p style={{ marginTop: 28 }}>Loading…</p>}>
        <ListingDetail params={params} />
      </Suspense>
    </div>
  );
}
