/** Simple country flags from the prototype. */
export type CountryCode = "ae" | "sa" | "pk" | "us";

const US_STRIPES = [0, 2, 4, 6, 8, 10, 12];

export function Flag({
  country,
  width = 22,
}: {
  country: CountryCode;
  width?: number;
}) {
  const height = Math.round(width * 0.68);
  return (
    <svg
      className="flag"
      width={width}
      height={height}
      viewBox="0 0 30 20"
      style={{
        borderRadius: 3,
        flex: "none",
        boxShadow: "0 0 0 1px rgba(0,0,0,.12)",
      }}
      aria-hidden="true"
    >
      {country === "ae" && (
        <>
          <rect width="30" height="20" fill="#fff" />
          <rect width="30" height="6.7" fill="#00732F" />
          <rect y="13.3" width="30" height="6.7" fill="#000" />
          <rect width="8" height="20" fill="#FF0000" />
        </>
      )}
      {country === "sa" && (
        <>
          <rect width="30" height="20" fill="#006C35" />
          <path d="M8 8h14M9 11.5h12" stroke="#fff" strokeWidth="1.2" />
          <path d="M9 14.5h13l-1.5 1" stroke="#fff" strokeWidth="1" />
        </>
      )}
      {country === "pk" && (
        <>
          <rect width="30" height="20" fill="#01411C" />
          <rect width="7.5" height="20" fill="#fff" />
          <circle cx="19" cy="10" r="5" fill="#fff" />
          <circle cx="20.5" cy="8.8" r="4.4" fill="#01411C" />
          <path
            d="M22.5 6.2l.6 1.6 1.7.1-1.3 1 .5 1.7-1.5-1-1.4 1 .4-1.7-1.3-1 1.7-.1z"
            fill="#fff"
          />
        </>
      )}
      {country === "us" && (
        <>
          <rect width="30" height="20" fill="#fff" />
          {US_STRIPES.map((k) => (
            <rect
              key={k}
              y={(k * 20) / 13}
              width="30"
              height={20 / 13}
              fill="#B22234"
            />
          ))}
          <rect width="13" height="10.8" fill="#3C3B6E" />
        </>
      )}
    </svg>
  );
}

export const COUNTRY_INFO: Record<
  CountryCode,
  {
    name: string;
    full: string;
    phone: string;
    currency: string;
    unit: string;
    trust: string;
    city: string;
  }
> = {
  ae: {
    name: "UAE",
    full: "United Arab Emirates",
    phone: "+971 50 000 0000",
    currency: "AED",
    unit: "sqft",
    trust: "DLD permit on every listing",
    city: "Dubai",
  },
  sa: {
    name: "KSA",
    full: "Saudi Arabia",
    phone: "+966 55 000 0000",
    currency: "SAR",
    unit: "sqm",
    trust: "REGA licence on every listing",
    city: "Riyadh",
  },
  pk: {
    name: "Pakistan",
    full: "Pakistan",
    phone: "0300 000 0000",
    currency: "PKR",
    unit: "marla",
    trust: "Checked against society records",
    city: "Lahore",
  },
  us: {
    name: "USA",
    full: "United States",
    phone: "(555) 000-0000",
    currency: "USD",
    unit: "sqft",
    trust: "MLS data refreshed every 15 minutes",
    city: "Austin, TX",
  },
};
