import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Band } from "@/components/layouts/Band";
import { COUNTRY_INFO } from "@/components/ui/Flag";
import { Icon } from "@/components/ui/Icon";
import { ListingPicture } from "@/features/properties/components/ListingArt";
import { StatusPill } from "@/features/properties/components/ListingTable";
import { PhotoPicker } from "@/features/properties/components/PhotoPicker";
import {
  addPhotosAction,
  photoAction,
} from "@/features/properties/server/actions";
import { getListingAsViewer } from "@/features/properties/server/listings";

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v) ?? "";

const DONE: Record<string, string> = {
  added: "Photos added. The first photo is the cover on cards and search.",
  removed: "Photo removed.",
  cover: "Cover photo changed.",
};

/** Add, remove and reorder (cover) photos of one of my ads. */
async function Photos({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Params>;
}) {
  const { id } = await params;
  const q = await searchParams;
  const result = await getListingAsViewer(id);
  if (!result.ok) notFound();
  const l = result.data;
  const info = COUNTRY_INFO[l.country];
  const done = DONE[one(q.done)];
  const error = one(q.error);

  return (
    <>
      <title>{`Photos · ${l.title} · Basera`}</title>
      <Band
        home={info.full}
        eyebrow="My Properties"
        title="Photos"
        text={l.title}
        crumb="Photos"
      />
      <div className="w x-side" style={{ marginTop: 28 }}>
        <div className="box">
          <div className="x-row x-sp" style={{ marginBottom: 14 }}>
            <h2 style={{ fontSize: 22, flex: "none" }}>
              {l.photos.length} {l.photos.length === 1 ? "photo" : "photos"}
            </h2>
            <span style={{ flex: "none" }}>
              <StatusPill status={l.status} />
            </span>
          </div>
          {done && (
            <p className="x-note" role="status">
              {done}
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
          {l.photos.length > 0 ? (
            <div className="pmgr">
              {l.photos.map((p, i) => (
                <div key={p.id}>
                  <div className="im">
                    <ListingPicture listing={l} uid={`m${i}`} index={i} />
                    {i === 0 && <span className="x-cover">Cover</span>}
                  </div>
                  <span className="x-st">
                    {i > 0 && (
                      <form action={photoAction}>
                        <input type="hidden" name="id" value={l.id} />
                        <input type="hidden" name="photo" value={p.id} />
                        <input type="hidden" name="do" value="cover" />
                        <button className="btn sm soft" type="submit">
                          Make cover
                        </button>
                      </form>
                    )}
                    <form action={photoAction}>
                      <input type="hidden" name="id" value={l.id} />
                      <input type="hidden" name="photo" value={p.id} />
                      <input type="hidden" name="do" value="remove" />
                      <button className="btn sm line" type="submit">
                        Remove
                      </button>
                    </form>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="m">
              No photos yet. Ads with 5 or more photos get many more calls.
            </p>
          )}

          <form action={addPhotosAction} style={{ marginTop: 22 }}>
            <input type="hidden" name="id" value={l.id} />
            <h3 style={{ fontSize: 19, marginBottom: 10 }}>Add photos</h3>
            <PhotoPicker existing={l.photos.length} />
            <button className="btn" type="submit" style={{ marginTop: 14 }}>
              <Icon name="plus" />
              Upload photos
            </button>
          </form>
        </div>

        <div className="x-k">
          <small>Your ad</small>
          <b style={{ fontSize: 18, display: "block", margin: "4px 0" }}>
            {l.title}
          </b>
          <small>
            {l.area_name}, {l.city}
          </small>
          <div
            style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}
          >
            <Link className="btn sm line" href={`/listings/${l.id}`}>
              View ad
            </Link>
            <Link className="btn sm line" href="/my-properties?tab=listings">
              My listings
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default function PhotosPage({
  params,
  searchParams,
}: PageProps<"/my-properties/photos/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="w" style={{ padding: "40px 0" }}>
          Loading…
        </div>
      }
    >
      <Photos params={params} searchParams={searchParams} />
    </Suspense>
  );
}
