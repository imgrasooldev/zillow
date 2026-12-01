/** Line icons from the prototype (same paths, 24x24, stroke 1.8). */
const ICONS = {
  home: { d: "M4 11l8-6 8 6v9H4zM10 20v-5h4v5" },
  heart: {
    d: "M12 20.5s-6.8-4.3-9.2-8.3C1 9 2.6 5.3 6.1 5.1c2.2-.1 3.9 1.1 5.9 3.3 2-2.2 3.7-3.4 5.9-3.3 3.5.2 5.1 3.9 3.3 7.1-2.4 4-9.2 8.3-9.2 8.3z",
  },
  search: { d: "M16.5 16.5L21 21", circle: { cx: 11, cy: 11, r: 7 } },
  shield: { d: "M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6zM9 12l2 2 4-4" },
  chat: { d: "M4 5h16v11H10l-6 4z" },
  bell: { d: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0" },
  user: { d: "M4 20c0-4 4-6 8-6s8 2 8 6", circle: { cx: 12, cy: 8, r: 4 } },
  phone: {
    d: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z",
  },
  plus: { d: "M12 5v14M5 12h14" },
  compare: { d: "M8 4v16M16 4v16M4 8h8M12 16h8" },
  globe: { d: "M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18", circle: { cx: 12, cy: 12, r: 9 } },
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name }: { name: IconName }) {
  const icon: { d: string; circle?: { cx: number; cy: number; r: number } } = ICONS[name];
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
      {icon.circle && <circle {...icon.circle} />}
      <path d={icon.d} />
    </svg>
  );
}
