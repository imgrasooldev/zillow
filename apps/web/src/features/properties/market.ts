import type { CountryCode } from "./types/listing";

/**
 * Per-country search settings from the prototype (core/data.js): cities, their areas and
 * where each area sits on the stylised search map (x, y on a 1000 x 700 canvas).
 */
export interface MarketInfo {
  areaWord: string;
  cities: Record<
    string,
    [area: string, x: number, y: number, kind: "apt" | "house" | "plot"][]
  >;
  /** Sample bank rates shown on the home page (the prototype marks them as sample figures). */
  banks: [
    short: string,
    color: string,
    name: string,
    product: string,
    rate: number,
    years: number,
  ][];
  /** Sample loan settings from the prototype: down payment %, yearly rate %, years. */
  loan: { down: number; rate: number; years: number };
}

export const MARKETS: Record<CountryCode, MarketInfo> = {
  ae: {
    areaWord: "community",
    banks: [
      ["EN", "#0D3B66", "Emirates NBD", "Fixed for 3 years", 4.19, 25],
      ["AD", "#B3001B", "ADCB", "Variable · EIBOR + 1.5%", 4.35, 25],
      ["FA", "#1B4D9B", "First Abu Dhabi Bank", "Fixed for 5 years", 4.49, 25],
      ["DI", "#0F6E5C", "Dubai Islamic Bank", "Islamic Ijara", 4.25, 25],
    ],
    loan: { down: 20, rate: 4.2, years: 25 },
    cities: {
      Dubai: [
        ["Downtown Dubai", 520, 300, "apt"],
        ["Dubai Marina", 180, 250, "apt"],
        ["Palm Jumeirah", 110, 120, "house"],
        ["Business Bay", 600, 360, "apt"],
        ["Jumeirah Village Circle", 300, 520, "apt"],
        ["Dubai Hills Estate", 430, 470, "house"],
        ["Arabian Ranches", 380, 620, "house"],
        ["Jumeirah Lake Towers", 230, 330, "apt"],
      ],
      "Abu Dhabi": [
        ["Saadiyat Island", 420, 180, "house"],
        ["Yas Island", 650, 380, "apt"],
        ["Al Reem Island", 480, 300, "apt"],
      ],
      Sharjah: [
        ["Aljada", 480, 360, "apt"],
        ["Al Majaz", 360, 280, "apt"],
      ],
    },
  },
  sa: {
    areaWord: "district",
    banks: [
      ["RJ", "#1C3F94", "Al Rajhi Bank", "Islamic · Murabaha", 5.2, 25],
      [
        "SN",
        "#00704A",
        "Saudi National Bank",
        "Islamic · fixed 5 years",
        5.35,
        25,
      ],
      ["RB", "#2E3192", "Riyad Bank", "Islamic · Ijara", 5.45, 25],
      ["AL", "#8C1D40", "Alinma Bank", "Islamic · Ijara", 5.5, 25],
    ],
    loan: { down: 10, rate: 5.3, years: 25 },
    cities: {
      Riyadh: [
        ["Al Malqa", 420, 160, "house"],
        ["Hittin", 300, 220, "house"],
        ["Al Narjis", 560, 140, "house"],
        ["Al Yasmin", 520, 240, "house"],
        ["KAFD", 460, 360, "apt"],
        ["Al Olaya", 420, 430, "apt"],
      ],
      Jeddah: [
        ["Obhur", 260, 160, "house"],
        ["Al Shati", 300, 320, "apt"],
        ["Al Rawdah", 480, 360, "apt"],
      ],
      Khobar: [
        ["Al Khobar Corniche", 520, 300, "apt"],
        ["Al Aqrabiyah", 400, 420, "house"],
      ],
    },
  },
  pk: {
    areaWord: "society",
    banks: [
      [
        "MB",
        "#0E7C66",
        "Meezan Bank",
        "Islamic · Diminishing Musharakah",
        12.9,
        25,
      ],
      ["HB", "#00796B", "HBL", "Fixed for 3 years", 13.2, 25],
      ["UB", "#1565C0", "UBL", "Floating · KIBOR + 2%", 13.5, 20],
      ["BA", "#B71C1C", "Bank Alfalah", "Islamic option", 13.7, 20],
    ],
    loan: { down: 30, rate: 13.5, years: 20 },
    cities: {
      Lahore: [
        ["DHA Phase 6", 560, 360, "house"],
        ["Bahria Town", 180, 560, "house"],
        ["Johar Town", 320, 380, "house"],
        ["Gulberg III", 520, 240, "apt"],
        ["Model Town", 430, 470, "house"],
        ["Lake City", 120, 640, "house"],
        ["DHA Phase 9 Prism", 880, 300, "plot"],
      ],
      Karachi: [
        ["Clifton", 360, 520, "apt"],
        ["DHA Phase 8", 420, 600, "house"],
        ["Bahria Town Karachi", 760, 200, "house"],
      ],
      Islamabad: [
        ["F-11", 360, 200, "house"],
        ["DHA Phase 2", 620, 420, "house"],
        ["Gulberg Greens", 700, 300, "apt"],
      ],
    },
  },
  us: {
    areaWord: "neighborhood",
    banks: [
      ["WF", "#B31E1E", "Wells Fargo", "30-year fixed", 6.38, 30],
      ["CH", "#117ACA", "Chase", "30-year fixed", 6.42, 30],
      ["RK", "#1E2A5A", "Rocket Mortgage", "30-year fixed", 6.29, 30],
      ["ZH", "#006AFF", "Basera Home Loans", "30-year fixed", 6.21, 30],
    ],
    loan: { down: 20, rate: 6.3, years: 30 },
    cities: {
      "Austin, TX": [
        ["Zilker", 360, 420, "house"],
        ["Mueller", 560, 220, "house"],
        ["East Austin", 620, 360, "house"],
        ["Downtown Austin", 480, 330, "apt"],
      ],
      "Miami, FL": [
        ["Brickell", 560, 380, "apt"],
        ["Coconut Grove", 420, 520, "house"],
        ["Coral Gables", 300, 480, "house"],
      ],
      "Seattle, WA": [
        ["Ballard", 260, 180, "house"],
        ["Capitol Hill", 520, 300, "apt"],
        ["Queen Anne", 380, 240, "house"],
      ],
    },
  },
};

export function areasOf(
  country: CountryCode,
): { area: string; city: string; kind: "apt" | "house" | "plot" }[] {
  return Object.entries(MARKETS[country].cities).flatMap(([city, list]) =>
    list.map(([area, , , kind]) => ({ area, city, kind })),
  );
}

/** Map position for an area; unknown areas get a stable spot from their name. */
export function mapPoint(
  country: CountryCode,
  area: string,
  salt: string,
): { x: number; y: number } {
  for (const list of Object.values(MARKETS[country].cities)) {
    const hit = list.find(
      ([name]) => name.toLowerCase() === area.toLowerCase(),
    );
    if (hit) return { x: hit[1], y: hit[2] };
  }
  let h = 0;
  for (const c of salt) h = (h * 31 + c.charCodeAt(0)) % 100003;
  return { x: 120 + (h % 760), y: 120 + ((h >> 3) % 500) };
}

/** Price steps for the "Max price" filters (prototype values). */
export function priceSteps(
  country: CountryCode,
  rent: boolean,
  home = false,
): number[] {
  if (home) {
    if (country === "pk") return [1e7, 2e7, 5e7, 1e8];
    if (country === "us") return [4e5, 7e5, 1e6, 2e6];
    return [1e6, 2e6, 4e6, 8e6];
  }
  if (rent) {
    if (country === "pk") return [100000, 250000, 500000];
    if (country === "us") return [2000, 3500, 6000];
    return [60000, 120000, 250000];
  }
  if (country === "pk") return [2e7, 5e7, 1e8];
  if (country === "us") return [5e5, 1e6, 2e6];
  if (country === "sa") return [1.5e6, 3e6, 6e6];
  return [1e6, 3e6, 8e6];
}
