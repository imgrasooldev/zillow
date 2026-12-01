/** Country skyline silhouette, ported from the prototype (deterministic, no user input). */

type Country = "ae" | "sa" | "pk" | "us";

function rng(seed: number) {
  let s = (seed * 9301 + 49297) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

type Shape =
  | {
      t: "rect";
      x: number;
      y: number;
      w: number;
      h: number;
      fill: string;
      o?: number;
    }
  | { t: "path"; d: string; fill: string; stroke?: string }
  | {
      t: "ellipse";
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      fill: string;
    };

function shapes(
  cc: Country,
  W: number,
  H: number,
  c1: string,
  c2: string,
  win?: string,
): Shape[] {
  const R = rng(cc.charCodeAt(0) * 7);
  const out: Shape[] = [];
  let x = -20;
  while (x < W) {
    const w = 34 + R() * 60;
    const h = H * (0.18 + R() * 0.38);
    out.push({ t: "rect", x, y: H - h, w, h, fill: c1 });
    x += w + 5;
  }
  const m = W * 0.62;
  const b = H;
  if (cc === "ae") {
    out.push({
      t: "path",
      fill: c2,
      d: `M${m - 26} ${b}L${m - 14} ${b - H * 0.55}L${m - 6} ${b - H * 0.72}L${m - 2} ${b - H * 0.95}L${m} ${b - H * 1.05}L${m + 2} ${b - H * 0.95}L${m + 6} ${b - H * 0.72}L${m + 14} ${b - H * 0.55}L${m + 26} ${b}Z`,
    });
    out.push({
      t: "path",
      fill: c2,
      d: `M${W * 0.3} ${b}V${b - H * 0.5}Q${W * 0.3 + 40} ${b - H * 0.62} ${W * 0.3 + 70} ${b - H * 0.4}V${b}Z`,
    });
  }
  if (cc === "sa") {
    out.push({
      t: "path",
      fill: c2,
      d: `M${m - 30} ${b}L${m - 20} ${b - H * 0.8}Q${m} ${b - H * 1.02} ${m + 20} ${b - H * 0.8}L${m + 30} ${b}Z`,
    });
    out.push({
      t: "ellipse",
      cx: m,
      cy: b - H * 0.78,
      rx: 12,
      ry: H * 0.09,
      fill: c1,
    });
    out.push({
      t: "rect",
      x: W * 0.32,
      y: b - H * 0.6,
      w: 40,
      h: H * 0.6,
      fill: c2,
    });
    out.push({
      t: "path",
      fill: c2,
      d: `M${W * 0.32} ${b - H * 0.6}L${W * 0.32 + 20} ${b - H * 0.72}L${W * 0.32 + 40} ${b - H * 0.6}Z`,
    });
  }
  if (cc === "pk") {
    out.push({
      t: "path",
      fill: c2,
      d: `M${m - 26} ${b}L${m - 12} ${b - H * 0.45}L${m - 8} ${b - H * 0.85}L${m - 4} ${b - H * 0.92}L${m} ${b - H * 1.02}L${m + 4} ${b - H * 0.92}L${m + 8} ${b - H * 0.85}L${m + 12} ${b - H * 0.45}L${m + 26} ${b}Z`,
    });
    const dx = W * 0.28;
    out.push({
      t: "rect",
      x: dx - 70,
      y: b - H * 0.32,
      w: 140,
      h: H * 0.32,
      fill: c2,
    });
    out.push({
      t: "path",
      fill: c2,
      d: `M${dx - 30} ${b - H * 0.32}Q${dx} ${b - H * 0.62} ${dx + 30} ${b - H * 0.32}Z`,
    });
    for (const o of [-60, 60]) {
      out.push({
        t: "path",
        fill: c2,
        d: `M${dx + o - 14} ${b - H * 0.32}Q${dx + o} ${b - H * 0.48} ${dx + o + 14} ${b - H * 0.32}Z`,
      });
      out.push({
        t: "rect",
        x: dx + o + (o < 0 ? -26 : 20),
        y: b - H * 0.6,
        w: 6,
        h: H * 0.6,
        fill: c2,
      });
    }
  }
  if (cc === "us") {
    for (const [tx, th] of [
      [m - 60, 0.7],
      [m - 20, 0.86],
      [m + 24, 0.62],
      [m + 60, 0.76],
    ]) {
      out.push({ t: "rect", x: tx, y: b - H * th, w: 36, h: H * th, fill: c2 });
      out.push({
        t: "path",
        fill: c2,
        d: `M${tx} ${b - H * th}L${tx + 18} ${b - H * th - 16}L${tx + 36} ${b - H * th}Z`,
      });
    }
    out.push({
      t: "path",
      fill: "none",
      stroke: c2,
      d: `M${W * 0.12} ${b - H * 0.18}Q${W * 0.3} ${b - H * 0.42} ${W * 0.45} ${b - H * 0.18}`,
    });
  }
  if (win) {
    const R2 = rng(5);
    for (let k = 0; k < 160; k++) {
      out.push({
        t: "rect",
        x: R2() * W,
        y: H * 0.45 + R2() * H * 0.52,
        w: 3,
        h: 4,
        fill: win,
        o: 0.3 + R2() * 0.6,
      });
    }
  }
  return out;
}

export function Skyline({
  country = "ae",
  className,
  colors = [
    "rgba(255,255,255,.10)",
    "rgba(255,255,255,.18)",
    "rgba(255,230,170,.9)",
  ],
  width: W = 800,
  height: H = 300,
  ground,
}: {
  country?: Country;
  className?: string;
  colors?: [string, string, string?];
  width?: number;
  height?: number;
  /** Optional strip of ground under the buildings (the home hero uses one). */
  ground?: { height: number; fill: string };
}) {
  const VH = H + (ground?.height ?? 0);
  return (
    <svg
      className={className}
      viewBox={`0 0 ${W} ${VH}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      {shapes(country, W, H, colors[0], colors[1], colors[2]).map((s, i) =>
        s.t === "rect" ? (
          <rect
            key={i}
            x={s.x}
            y={s.y}
            width={s.w}
            height={s.h}
            fill={s.fill}
            opacity={s.o}
          />
        ) : s.t === "ellipse" ? (
          <ellipse
            key={i}
            cx={s.cx}
            cy={s.cy}
            rx={s.rx}
            ry={s.ry}
            fill={s.fill}
          />
        ) : (
          <path
            key={i}
            d={s.d}
            fill={s.fill}
            stroke={s.stroke}
            strokeWidth={s.stroke ? 5 : undefined}
          />
        ),
      )}
      {ground && (
        <rect y={H} width={W} height={ground.height} fill={ground.fill} />
      )}
    </svg>
  );
}
