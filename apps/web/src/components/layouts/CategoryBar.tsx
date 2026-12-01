"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const ITEMS: { label: string; href: string; isNew?: boolean }[] = [
  { label: "Buy", href: "/search?purpose=sale" },
  { label: "Rent", href: "/search?purpose=rent" },
  { label: "Off-Plan", href: "/off-plan", isNew: true },
  { label: "New Projects", href: "/projects" },
  { label: "Commercial", href: "/search?type=commercial" },
  { label: "Sold", href: "/market?tab=sold" },
  { label: "Home Loans", href: "/home-loans", isNew: true },
  { label: "Agents", href: "/agents" },
  { label: "Market", href: "/market" },
];

function activeLabel(path: string, query: URLSearchParams): string {
  if (path === "/search") {
    if (query.get("type") === "commercial") return "Commercial";
    return query.get("purpose") === "rent" || query.get("mode") === "rent"
      ? "Rent"
      : "Buy";
  }
  if (path.startsWith("/listings/")) return "Buy";
  const hit = ITEMS.find((i) => i.href.split("?")[0] === path);
  return hit?.label ?? "";
}

/** Souk Red category bar (`nav.cbar`), with the current section in red. */
export function CategoryBar() {
  const active = activeLabel(
    usePathname(),
    new URLSearchParams(useSearchParams().toString()),
  );
  return (
    <div className="w">
      {ITEMS.map((c) => (
        <Link
          key={c.label}
          href={c.href}
          className={c.label === active ? "on" : undefined}
        >
          {c.label}
          {c.isNew && <em>NEW</em>}
        </Link>
      ))}
    </div>
  );
}

export function CategoryBarFallback() {
  return (
    <div className="w">
      {ITEMS.map((c) => (
        <Link key={c.label} href={c.href}>
          {c.label}
          {c.isNew && <em>NEW</em>}
        </Link>
      ))}
    </div>
  );
}
