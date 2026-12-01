/** Line icons from the prototype (same paths, 24x24, stroke 1.8). */
const ICONS = {
  home: { d: "M4 11l8-6 8 6v9H4zM10 20v-5h4v5" },
  heart: {
    d: "M12 20.5s-6.8-4.3-9.2-8.3C1 9 2.6 5.3 6.1 5.1c2.2-.1 3.9 1.1 5.9 3.3 2-2.2 3.7-3.4 5.9-3.3 3.5.2 5.1 3.9 3.3 7.1-2.4 4-9.2 8.3-9.2 8.3z",
  },
  search: { d: "M16.5 16.5L21 21", circle: { cx: 11, cy: 11, r: 7 } },
  shield: {
    d: "M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6zM9 12l2 2 4-4",
  },
  chat: { d: "M4 5h16v11H10l-6 4z" },
  bell: { d: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0" },
  user: { d: "M4 20c0-4 4-6 8-6s8 2 8 6", circle: { cx: 12, cy: 8, r: 4 } },
  phone: {
    d: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z",
  },
  plus: { d: "M12 5v14M5 12h14" },
  compare: { d: "M8 4v16M16 4v16M4 8h8M12 16h8" },
  globe: {
    d: "M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
    circle: { cx: 12, cy: 12, r: 9 },
  },
  bed: { d: "M3 18v-8m0 4h18v4m0-4v-2a3 3 0 0 0-3-3h-7v5" },
  bath: {
    d: "M4 12h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-2zM6 12V6a2 2 0 0 1 4 0",
  },
  area: { d: "M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5" },
  pin: {
    d: "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z",
    circle: { cx: 12, cy: 9.5, r: 2.4 },
  },
  check: { d: "M5 12.5l4.5 4.5L19 7" },
  arrow: { d: "M5 12h14M13 6l6 6-6 6" },
  bank: { d: "M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18" },
  cal: {
    d: "M4 10h16M9 3v4M15 3v4",
    rect: { x: 4, y: 5, width: 16, height: 15, rx: 2 },
  },
  grid: { d: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
  map: { d: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" },
  spark: { d: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" },
  trend: { d: "M3 17l5-5 4 3 8-8M15 7h5v5" },
  key: { d: "M14 10h7M18 10v3", circle: { cx: 9, cy: 10, r: 5 } },
  tag: { d: "M3 12V4h8l9 9-8 8z", circle: { cx: 7.5, cy: 8.5, r: 1.5 } },
  cube: { d: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5" },
  doc: { d: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" },
  car: { d: "M5 16V11l2-5h10l2 5v5M5 16h14M7 19v-3M17 19v-3" },
  school: { d: "M3 9l9-5 9 5-9 5zM7 11v5c3 2 7 2 10 0v-5" },
  draw: { d: "M4 20l4-1 11-11-3-3L5 16zM14 6l3 3" },
  build: { d: "M6 20V4h12v16M9 8h2M13 8h2M9 12h2M13 12h2M10 20v-3h4v3" },
  mail: { d: "M4 6h16v12H4zM4 7l8 6 8-6" },
  play: { d: "M8 5l11 7-11 7z" },
  wa: {
    d: "M4 20l1.5-4A8 8 0 1 1 8 19zM9 9c0 3 3 6 6 6l1-2-2-1-1 1c-1 0-3-2-3-3l1-1-1-2z",
  },
  eye: {
    d: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z",
    circle: { cx: 12, cy: 12, r: 3 },
  },
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name }: { name: IconName }) {
  const icon: {
    d: string;
    circle?: { cx: number; cy: number; r: number };
    rect?: { x: number; y: number; width: number; height: number; rx: number };
  } = ICONS[name];
  return (
    <svg
      className="i"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icon.rect && <rect {...icon.rect} />}
      {icon.circle && <circle {...icon.circle} />}
      <path d={icon.d} />
    </svg>
  );
}
