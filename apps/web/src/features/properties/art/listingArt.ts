/**
 * Port of the prototype's `art()` house illustration (core/art.js on the design branch).
 * Deterministic: the same seed always draws the same picture, so server and client agree.
 */

export type ArtKind = "House" | "Apartment" | "Plot";

const SK = [
  ["#BFDDF6", "#FDF1E2"],
  ["#F9C9A6", "#FDEFE2"],
  ["#B9D9EE", "#EEF6F3"],
  ["#D9D2F2", "#FBEFE8"],
  ["#BFE3E0", "#F6F3E6"],
  ["#FAC4B4", "#FDEBDD"],
];
const FAC = [
  { w: "#FBFAF7", w2: "#E4DFD4", t: "#23272B", a: "#A8744A", a2: "#7C5332" },
  { w: "#F3EADB", w2: "#D6C6AB", t: "#3A322A", a: "#62786B", a2: "#46584E" },
  { w: "#F4F5F6", w2: "#CDD3D8", t: "#1E2428", a: "#B98A5C", a2: "#8C6540" },
  { w: "#F8EEE2", w2: "#E0CDB9", t: "#2D2521", a: "#B56A48", a2: "#8A4D32" },
];

/** Same generator as the prototype's `rng(seed)`. */
export function rng(seed: number): () => number {
  let s = (seed * 9301 + 49297) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Turn a UUID (or any text) into a small stable number. */
export function seedOf(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++)
    h = (h * 31 + text.charCodeAt(i)) % 99991;
  return h;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Inner SVG markup (no outer <svg>) for viewBox "0 0 400 250". `id` must be unique on the page. */
export function artMarkup(
  seed: number,
  kind: ArtKind,
  id: string,
  opts: { night?: boolean; plotNo?: string } = {},
): string {
  const Rr = rng(seed * 13 + 7);
  const N = !!opts.night;
  const S = N ? ["#131A3A", "#3D3470"] : SK[seed % SK.length];
  const F = FAC[seed % FAC.length];
  const W1 = N ? "#444456" : F.w;
  const W2 = N ? "#2B2B3A" : F.w2;
  const TR = N ? "#101018" : F.t;
  let s =
    "<defs>" +
    `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S[0]}"/><stop offset="1" stop-color="${S[1]}"/></linearGradient>` +
    `<linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${W1}"/><stop offset="1" stop-color="${W2}"/></linearGradient>` +
    `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1">` +
    (N
      ? '<stop offset="0" stop-color="#FFE2A6"/><stop offset="1" stop-color="#F3A04E"/>'
      : '<stop offset="0" stop-color="#274355"/><stop offset=".5" stop-color="#7FA3B8"/><stop offset="1" stop-color="#2B4352"/>') +
    "</linearGradient>" +
    `<linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${N ? "#1D2B26" : "#A9CF93"}"/><stop offset="1" stop-color="${N ? "#141C1B" : "#86B576"}"/></linearGradient>` +
    `<linearGradient id="${id}d" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${N ? "#5A4334" : F.a}"/><stop offset="1" stop-color="${N ? "#3E2D22" : F.a2}"/></linearGradient>` +
    `<radialGradient id="${id}u"><stop offset="0" stop-color="#FFF6D8" stop-opacity=".95"/><stop offset=".35" stop-color="#FFE9B0" stop-opacity=".45"/><stop offset="1" stop-color="#FFE9B0" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${N ? "#2B4A36" : "#6FA867"}"/><stop offset="1" stop-color="${N ? "#1B3024" : "#3F7A49"}"/></linearGradient></defs>` +
    `<rect x="-400" y="-300" width="1200" height="650" fill="url(#${id}s)"/>`;
  const sx = Rr() > 0.5 ? 320 : 90;
  s += `<circle cx="${sx}" cy="52" r="70" fill="url(#${id}u)"/><circle cx="${sx}" cy="52" r="${N ? 13 : 17}" fill="#FFF8E2"/>`;
  if (N) {
    for (let i = 0; i < 34; i++)
      s += `<circle cx="${-100 + Rr() * 600}" cy="${Rr() * 130 - 20}" r="${Rr() * 1.1 + 0.3}" fill="#fff" opacity="${0.35 + Rr() * 0.6}"/>`;
  } else {
    for (const c of [
      [70 + Rr() * 60, 58, 34],
      [250 + Rr() * 60, 36, 26],
    ]) {
      s += `<g fill="#fff" opacity=".75"><ellipse cx="${c[0]}" cy="${c[1]}" rx="${c[2]}" ry="${c[2] * 0.32}"/><ellipse cx="${c[0] + c[2] * 0.4}" cy="${c[1] - c[2] * 0.2}" rx="${c[2] * 0.55}" ry="${c[2] * 0.32}"/></g>`;
    }
  }
  s += `<path d="M-400 205Q-200 150 -40 178T230 168T520 176T800 160V260H-400Z" fill="${N ? "#1A2244" : "#9DBFB0"}" opacity="${N ? 0.8 : 0.45}"/>`;
  for (let i = 0; i < 11; i++) {
    const cx = -60 + i * 52 + Rr() * 20;
    const r = 17 + Rr() * 15;
    s += `<circle cx="${cx}" cy="${198 - Rr() * 10}" r="${r}" fill="url(#${id}t)" opacity="${N ? 0.75 : 0.55}"/>`;
  }
  s += `<rect x="-400" y="204" width="1200" height="60" fill="url(#${id}l)"/>`;
  if (kind === "Plot") {
    s +=
      '<path d="M50 240L120 204H300L360 240Z" fill="#D2BE95"/><path d="M50 240L120 204H300L360 240Z" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="8 6"/>';
    for (const p of [
      [50, 240],
      [120, 204],
      [300, 204],
      [360, 240],
    ])
      s += `<rect x="${p[0] - 2.5}" y="${p[1] - 14}" width="5" height="14" fill="#C2412D"/>`;
    s += `<rect x="212" y="150" width="5" height="62" fill="#3A332B"/><rect x="170" y="124" width="90" height="38" rx="4" fill="#fff" stroke="#3A332B" stroke-width="2.5"/><text x="215" y="149" text-anchor="middle" font-family="monospace" font-size="14" font-weight="700" fill="#12201A">PLOT ${esc(opts.plotNo ?? "")}</text>`;
  } else if (kind === "Apartment") {
    s += `<ellipse cx="205" cy="208" rx="150" ry="9" fill="#000" opacity=".16"/><rect x="236" y="62" width="100" height="146" fill="${N ? "#2A2A3A" : "#DCDAD3"}"/>`;
    for (let f = 0; f < 7; f++)
      for (let c = 0; c < 3; c++)
        s += `<rect x="${246 + c * 30}" y="${76 + f * 19}" width="21" height="11" rx="1" fill="${N && Rr() > 0.35 ? "#FAD08A" : "#8FA3AF"}" opacity=".9"/>`;
    s += `<rect x="104" y="30" width="140" height="178" fill="url(#${id}w)"/><rect x="98" y="24" width="152" height="8" rx="1" fill="${TR}"/>`;
    for (let f = 0; f < 8; f++)
      s += `<rect x="112" y="${42 + f * 20}" width="100" height="13" fill="url(#${id}g)"/><path d="M118 ${55 + f * 20}l16-13h8l-16 13z" fill="#fff" opacity="${N ? 0 : 0.22}"/><rect x="108" y="${57 + f * 20}" width="108" height="3" rx="1" fill="${TR}" opacity=".55"/>`;
    s += `<rect x="218" y="30" width="26" height="178" fill="url(#${id}d)"/><rect x="140" y="182" width="56" height="26" fill="${TR}"/><rect x="146" y="186" width="44" height="22" fill="url(#${id}g)" opacity=".9"/>`;
  } else {
    const x0 = 62 + Rr() * 14;
    const w = 262 + Rr() * 20;
    const cant = Rr() > 0.5;
    const ux = cant ? x0 - 14 : x0 + 46;
    const uw = w * 0.7;
    s += `<ellipse cx="${x0 + w / 2}" cy="208" rx="${w * 0.6}" ry="9" fill="#000" opacity=".18"/><rect x="${x0}" y="140" width="${w}" height="68" fill="url(#${id}w)"/>`;
    s += `<rect x="${x0 + 16}" y="151" width="${w * 0.38}" height="50" fill="${TR}"/><rect x="${x0 + 19}" y="154" width="${w * 0.38 - 6}" height="44" fill="url(#${id}g)"/><path d="M${x0 + 30} 198l34-44h14l-34 44z" fill="#fff" opacity="${N ? 0 : 0.2}"/><rect x="${x0 + 19 + (w * 0.38 - 6) / 2}" y="154" width="2" height="44" fill="${TR}"/>`;
    s += `<rect x="${x0 + w * 0.47}" y="158" width="26" height="50" fill="url(#${id}d)"/><rect x="${x0 + w * 0.62}" y="150" width="${w * 0.3}" height="58" fill="${N ? "#30303E" : F.w2}"/>`;
    for (let k = 0; k < 6; k++)
      s += `<rect x="${x0 + w * 0.62}" y="${156 + k * 9}" width="${w * 0.3}" height="1.4" fill="#000" opacity=".12"/>`;
    s += `<rect x="${x0}" y="140" width="${w}" height="7" fill="#000" opacity=".14"/><rect x="${ux}" y="80" width="${uw}" height="62" fill="url(#${id}w)"/><rect x="${ux + uw - 66}" y="80" width="66" height="62" fill="url(#${id}d)"/>`;
    for (let k = 0; k < 9; k++)
      s += `<rect x="${ux + uw - 62 + k * 7}" y="84" width="1.8" height="54" fill="#000" opacity=".16"/>`;
    s += `<rect x="${ux + 14}" y="92" width="${uw - 98}" height="38" fill="${TR}"/><rect x="${ux + 17}" y="95" width="${uw - 104}" height="32" fill="url(#${id}g)"/><path d="M${ux + 26} 127l24-32h12l-24 32z" fill="#fff" opacity="${N ? 0 : 0.22}"/><rect x="${ux + 17 + (uw - 104) / 2}" y="95" width="2" height="32" fill="${TR}"/>`;
    s += `<rect x="${ux - 8}" y="73" width="${uw + 16}" height="8" rx="1" fill="${TR}"/><rect x="${x0 - 8}" y="133" width="${w + 16}" height="8" rx="1" fill="${TR}"/>`;
    if (N)
      s += `<ellipse cx="${x0 + 19 + w * 0.19}" cy="212" rx="${w * 0.26}" ry="9" fill="#F7B55E" opacity=".28"/>`;
    s += `<path d="M${x0 + w * 0.47 - 4} 208h34l14 44h-70z" fill="${N ? "#3B3F4A" : "#E9E2D4"}" opacity=".9"/>`;
    const wall = N ? "#34343F" : F.w2;
    s += `<rect x="18" y="190" width="${x0 + w * 0.6 - 18}" height="20" fill="${wall}"/><rect x="${x0 + w * 0.6 + 72}" y="190" width="${382 - (x0 + w * 0.6 + 72)}" height="20" fill="${wall}"/><rect x="18" y="187" width="364" height="4" fill="${TR}" opacity=".9"/><rect x="${x0 + w * 0.6}" y="190" width="72" height="20" fill="${TR}"/>`;
    for (let k = 0; k < 9; k++)
      s += `<rect x="${x0 + w * 0.6 + 5 + k * 7.6}" y="193" width="1.8" height="15" fill="#fff" opacity=".28"/>`;
    s += `<path d="M36 190q-2-26 2-42" stroke="#6B5140" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="38" cy="138" r="22" fill="url(#${id}t)"/><circle cx="52" cy="150" r="15" fill="url(#${id}t)"/><circle cx="26" cy="152" r="13" fill="url(#${id}t)"/>`;
    s +=
      '<path d="M362 190q5-40-4-74" stroke="#7A6250" stroke-width="5" fill="none" stroke-linecap="round"/>';
    for (let k = 0; k < 7; k++) {
      const a = ((k * 51 - 20) * Math.PI) / 180;
      s += `<path d="M358 116q${Math.cos(a) * 16} ${Math.sin(a) * 8 - 8} ${Math.cos(a) * 30} ${Math.sin(a) * 14 + 4}" stroke="url(#${id}t)" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
    }
  }
  for (let i = 0; i < 7; i++) {
    const bx = 10 + i * 62 + Rr() * 20;
    s += `<ellipse cx="${bx}" cy="${kind === "Plot" ? 246 : 214}" rx="${14 + Rr() * 8}" ry="${7 + Rr() * 3}" fill="url(#${id}t)"/>`;
  }
  return s;
}
