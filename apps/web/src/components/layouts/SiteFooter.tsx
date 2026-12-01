import Link from "next/link";

import { Flag, COUNTRY_INFO, type CountryCode } from "@/components/ui/Flag";

const COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: "Buy and rent",
    links: [
      ["Homes for sale", "/search?purpose=sale"],
      ["Homes for rent", "/search?purpose=rent"],
      ["Off-plan and new projects", "/projects"],
      ["Commercial", "/search?type=commercial"],
      ["Land and plots", "/search?type=plot"],
      ["Sold homes", "/market?tab=sold"],
    ],
  },
  {
    title: "Tools",
    links: [
      ["Home value estimate", "/estimate"],
      ["Buy Ability", "/home-loans"],
      ["Mortgage calculator", "/calculators"],
      ["Rent vs buy", "/calculators?tab=rentbuy"],
      ["Market reports", "/market"],
      ["Map search", "/search?purpose=sale"],
    ],
  },
  {
    title: "Company",
    links: [
      ["About us", "/about"],
      ["Careers", "/careers"],
      ["Help centre", "/support"],
      ["Contact us", "/contact"],
      ["Terms", "/terms"],
      ["Privacy", "/privacy"],
    ],
  },
];

/** Prototype footer (Souk Red: light grey, red dot on the logo). */
export function SiteFooter() {
  return (
    <footer className="ft">
      <div className="w fg">
        <div>
          <Link className="logo" href="/">
            basera
            <i />
          </Link>
          <p className="m">
            Homes, plots and rentals in the UAE, Saudi Arabia, Pakistan and the
            USA, with a fair price for every address.
          </p>
          <div className="apps">
            {["App Store", "Google Play", "AppGallery"].map((store) => (
              <Link key={store} href="/app">
                <span>{store}</span>
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h4>Countries</h4>
          {(Object.keys(COUNTRY_INFO) as CountryCode[]).map((cc) => (
            <Link key={cc} href={`/?country=${cc}`} prefetch={false}>
              <span>
                <Flag country={cc} width={16} /> {COUNTRY_INFO[cc].full}
              </span>
            </Link>
          ))}
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4>{col.title}</h4>
            {col.links.map(([label, href]) => (
              <Link key={label} href={href}>
                <span>{label}</span>
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="w fb">
        <span>Basera · listings shown are sample data during development.</span>
        <span>© 2026 Basera · English · العربية · اردو</span>
      </div>
    </footer>
  );
}
