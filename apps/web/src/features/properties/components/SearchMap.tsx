import { mapPoint } from "../market";
import type { CountryCode, Listing } from "../types/listing";
import { formatMoney } from "../utils/format";

const LAND = "#EEF1EA";
const BLOCK = "#FFFFFF";
const PARK = "#D3EBD3";
const ROAD = "#E4E8E1";
const WATER = "#BFDDF2";
const LABEL = "#8A948C";
const FONT = "Nunito Sans, system-ui, sans-serif";

const WATERS: Record<CountryCode, string> = {
  ae: `<path d="M-10 0H180Q120 200 90 360T60 720H-10Z" fill="${WATER}"/><path d="M120 120c40-20 80-10 90 20s-30 50-60 40-60-40-30-60z" fill="${WATER}"/>`,
  sa: `<path d="M-20 420C200 380 380 470 560 430S880 360 1020 400" stroke="${WATER}" stroke-width="22" fill="none"/>`,
  pk: `<path d="M-20 110C200 170 360 60 560 170S860 430 1020 360" stroke="${WATER}" stroke-width="16" fill="none"/>`,
  us: `<path d="M-20 560C220 520 360 640 600 560S900 470 1020 500" stroke="${WATER}" stroke-width="26" fill="none"/>`,
};
const LABELS: Record<CountryCode, [string, string]> = {
  ae: ["DOWNTOWN", "SHEIKH ZAYED RD"],
  sa: ["KAFD", "KING FAHD RD"],
  pk: ["GULBERG", "MAIN BOULEVARD"],
  us: ["DOWNTOWN", "I-35"],
};

export function pinPoint(listing: Listing) {
  return mapPoint(listing.country, listing.area_name, listing.id);
}

/** Port of the prototype's `mapSVG()`: a drawn city map with a price pin per listing. */
export function SearchMap({
  country,
  listings,
  activeId,
}: {
  country: CountryCode;
  listings: Listing[];
  activeId?: string;
}) {
  const W = 1000;
  const H = 700;
  let s = `<rect width="${W}" height="${H}" fill="${LAND}"/>`;
  for (let x = 0; x < 11; x++)
    for (let y = 0; y < 8; y++) {
      const park = (x * 7 + y * 3) % 11 === 0;
      s += `<rect x="${x * 92 + 6}" y="${y * 90 + 6}" width="80" height="78" rx="9" fill="${park ? PARK : BLOCK}"/>`;
    }
  s += WATERS[country];
  s += `<rect x="0" y="${H * 0.42}" width="${W}" height="14" fill="${ROAD}"/><rect x="${W * 0.48}" y="0" width="14" height="${H}" fill="${ROAD}"/>`;
  const [district, road] = LABELS[country];
  s += `<text x="40" y="${H * 0.42 - 8}" font-family="${FONT}" font-size="12" font-weight="700" letter-spacing="2" fill="${LABEL}">${road}</text><text x="${W * 0.55}" y="80" font-family="${FONT}" font-size="12" font-weight="700" letter-spacing="2" fill="${LABEL}">${district}</text>`;
  for (const l of listings) {
    const { x, y } = pinPoint(l);
    const t = formatMoney(l.country, Number(l.price.amount)).replace(
      /^(AED|SAR|PKR) /,
      "",
    );
    const w = t.length * 8.2 + 22;
    const on = l.id === activeId;
    const bg = on ? "#D7141A" : "#fff";
    const fg = on ? "#fff" : "#1F2428";
    s += `<g transform="translate(${x} ${y})"><path d="M-6 -1L0 7L6 -1Z" fill="${bg}"/><rect x="${-w / 2}" y="-30" width="${w}" height="29" rx="7" fill="${bg}" stroke="#D5DAD6"/><text y="-11" text-anchor="middle" font-family="${FONT}" font-weight="800" font-size="13" fill="${fg}">${t}</text></g>`;
  }
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      style={{ width: "100%", height: "100%", display: "block" }}
      role="img"
      aria-label="Map of the results"
      dangerouslySetInnerHTML={{ __html: s }}
    />
  );
}
