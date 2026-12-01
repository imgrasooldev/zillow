import Link from "next/link";
import { Suspense } from "react";

import { ListingCard } from "@/features/properties/components/ListingCard";
import { searchListings } from "@/features/properties/services/listings";
import {
  COUNTRIES,
  type CountryCode,
  type ListingPage,
  type ListingSearch,
  type PropertyType,
  type Purpose,
} from "@/features/properties/types/listing";
import { ApiError } from "@/lib/api-client";

import styles from "./page.module.css";

const PURPOSES: Purpose[] = ["sale", "rent"];
const TYPES: PropertyType[] = ["apartment", "villa", "house", "plot"];

function pick<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined;
}

async function Home({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const params = await searchParams;
  const country = pick(params.country, Object.keys(COUNTRIES) as CountryCode[]) ?? "ae";
  const search: ListingSearch = {
    country,
    purpose: pick(params.purpose, PURPOSES),
    type: pick(params.type, TYPES),
    q: typeof params.q === "string" && params.q.length >= 2 ? params.q : undefined,
  };

  let page: ListingPage | null = null;
  let error: string | null = null;
  try {
    page = await searchListings(search);
  } catch (e) {
    error = e instanceof ApiError ? e.problem.detail : "The Basera API is not reachable.";
  }

  const link = (changes: Partial<ListingSearch>) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...search, ...changes })) if (v) next.set(k, String(v));
    return `/?${next.toString()}`;
  };

  return (
    <>
      <section className={styles.hero}>
        <h1>Find your next home in {COUNTRIES[country].name}</h1>
        <form className={styles.search} action="/">
          <input type="hidden" name="country" value={country} />
          {search.purpose && <input type="hidden" name="purpose" value={search.purpose} />}
          <input
            name="q"
            defaultValue={search.q}
            placeholder="Search a community, society or title"
            aria-label="Search"
          />
          <button type="submit">Search</button>
        </form>
        <nav className={styles.chips} aria-label="Country">
          {(Object.keys(COUNTRIES) as CountryCode[]).map((cc) => (
            <Link key={cc} href={link({ country: cc })} aria-current={cc === country}>
              {COUNTRIES[cc].name}
            </Link>
          ))}
        </nav>
      </section>

      <nav className={styles.filters} aria-label="Filters">
        {PURPOSES.map((p) => (
          <Link
            key={p}
            href={link({ purpose: search.purpose === p ? undefined : p })}
            aria-current={search.purpose === p}
          >
            {p === "sale" ? "Buy" : "Rent"}
          </Link>
        ))}
        {TYPES.map((t) => (
          <Link
            key={t}
            href={link({ type: search.type === t ? undefined : t })}
            aria-current={search.type === t}
          >
            {t[0].toUpperCase() + t.slice(1)}s
          </Link>
        ))}
      </nav>

      {error && (
        <p className={styles.notice} role="alert">
          {error} Start it with <code>make backend-dev</code>.
        </p>
      )}
      {page && page.items.length === 0 && <p className={styles.notice}>No homes match yet.</p>}
      {page && page.items.length > 0 && (
        <section className={styles.grid}>
          {page.items.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </section>
      )}
    </>
  );
}

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<p className={styles.notice}>Loading homes…</p>}>
      <Home searchParams={searchParams} />
    </Suspense>
  );
}
