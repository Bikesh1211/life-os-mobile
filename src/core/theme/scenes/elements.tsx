import { createContext, useContext } from "react";
import { Circle, Ellipse, G, Line, Path, Rect } from "react-native-svg";

import { VIEW_H, VIEW_W, mulberry32, scatter } from "./random";

/**
 * The decorative element library.
 *
 * Every scene is assembled from these. They are original drawings — shelves,
 * ridgelines, a skyline, orbits, curtain folds — not traced from anyone's
 * artwork, which is both the licence-safe answer and the better one: a
 * silhouette drawn from primitives re-tints itself, scales without a raster,
 * and costs one composited layer instead of a network request.
 *
 * The web versions read `currentColor` and a CSS variable for the accent.
 * React Native SVG has neither, so the two colours arrive through a context —
 * which does the same job with the same reach, and keeps every element free of
 * colour props it would otherwise have to thread down through four levels.
 */

interface SceneInk {
  ink: string;
  accent: string;
}

const InkContext = createContext<SceneInk>({ ink: "#ffffff", accent: "#6f9fd8" });

export const SceneInkProvider = InkContext.Provider;

function useInk(): SceneInk {
  return useContext(InkContext);
}

/* ── Shelving ─────────────────────────────────────────────────────────────
   A library wall: bays of boards with individual books standing on them.
   Books are generated so no two bays repeat, and a few are picked out in the
   accent so the wall has warmth in it rather than being a grid of ticks. */

const BAYS = (() => {
  const rand = mulberry32(20260901);
  return [40, 250, 460, 670, 880].map((x) => {
    const w = 170;
    const shelves = [110, 210, 310, 410, 510];
    const books = shelves.flatMap((y) => {
      const out: { x: number; y: number; w: number; h: number; tone: number }[] = [];
      let cursor = x + 4;
      while (cursor < x + w - 10) {
        const bw = 5 + rand() * 11;
        const bh = 46 + rand() * 34;
        out.push({ x: cursor, y: y - bh, w: bw, h: bh, tone: rand() });
        cursor += bw + 1.5 + rand() * 2;
      }
      return out;
    });
    return { x, w, shelves, books };
  });
})();

export function Shelves({ opacity = 0.5 }: { opacity?: number }) {
  const { ink, accent } = useInk();
  return (
    <G opacity={opacity}>
      {BAYS.map((bay) => (
        <G key={bay.x}>
          {bay.shelves.map((y) => (
            <Rect key={y} x={bay.x} y={y} width={bay.w} height={3} fill={ink} opacity={0.7} />
          ))}
          <Rect x={bay.x - 5} y={40} width={5} height={490} fill={ink} opacity={0.55} />
          {bay.books.map((book, i) => (
            <Rect
              key={i}
              x={book.x}
              y={book.y}
              width={book.w}
              height={book.h}
              fill={book.tone > 0.84 ? accent : ink}
              opacity={book.tone > 0.84 ? 0.5 : 0.42 + book.tone * 0.3}
            />
          ))}
        </G>
      ))}
    </G>
  );
}

/* ── Terrain ──────────────────────────────────────────────────────────────
   Contour lines, not a grid: terrain is the subject. Each ridge is one open
   quadratic path so the line reads as land rather than as a chart. */

const RIDGES = (() => {
  const rand = mulberry32(20260817);
  return Array.from({ length: 10 }, (_, i) => {
    const baseY = 30 + i * 58;
    const pts = Array.from({ length: 6 }, (_, k) => ({
      x: (VIEW_W / 5) * k,
      y: baseY + (rand() - 0.5) * 58,
    }));
    const d = pts
      .map((p, k) =>
        k === 0
          ? `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
          : `Q ${((pts[k - 1].x + p.x) / 2).toFixed(1)} ${pts[k - 1].y.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`,
      )
      .join(" ");
    return { id: i, d, emphasis: i % 3 === 0 };
  });
})();

export function Contours({ opacity = 0.85 }: { opacity?: number }) {
  const { ink, accent } = useInk();
  return (
    <G opacity={opacity}>
      {RIDGES.map((ridge) => (
        <Path
          key={ridge.id}
          d={ridge.d}
          fill="none"
          stroke={ridge.emphasis ? accent : ink}
          strokeWidth={ridge.emphasis ? 1.4 : 1}
          opacity={ridge.emphasis ? 0.55 : 0.4}
        />
      ))}
    </G>
  );
}

/** Survey fixes — the marks a map acquires from being used. */
export function SurveyMarks({ opacity = 0.75 }: { opacity?: number }) {
  const { accent } = useInk();
  const fixes = scatter(20260818, 11, (rand) => ({
    x: rand() * VIEW_W,
    y: rand() * VIEW_H,
    r: 4 + rand() * 5,
    kind: rand(),
  }));
  return (
    <G opacity={opacity}>
      {fixes.map((f, i) =>
        f.kind > 0.5 ? (
          <Circle key={i} cx={f.x} cy={f.y} r={f.r} fill="none" stroke={accent} strokeWidth={1} />
        ) : (
          <G key={i}>
            <Line
              x1={f.x - f.r}
              y1={f.y}
              x2={f.x + f.r}
              y2={f.y}
              stroke={accent}
              strokeWidth={1}
            />
            <Line
              x1={f.x}
              y1={f.y - f.r}
              x2={f.x}
              y2={f.y + f.r}
              stroke={accent}
              strokeWidth={1}
            />
          </G>
        ),
      )}
    </G>
  );
}

/**
 * Layered mountain silhouettes.
 *
 * Contour lines alone give terrain a texture but no body, and a scene built
 * only from hairlines dissolves under the readability wash. These are filled
 * ranges receding into haze — four bands, each lighter and higher than the one
 * in front, which is what actually puts you outdoors.
 */
const RANGES = (() => {
  const rand = mulberry32(20260819);
  return [0, 1, 2, 3].map((band) => {
    const baseY = 250 + band * 74;
    const peaks = Array.from({ length: 9 }, (_, k) => ({
      x: (VIEW_W / 8) * k,
      y: baseY - rand() * (150 - band * 26),
    }));
    const d =
      peaks
        .map((p, k) =>
          k === 0 ? `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}` : `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`,
        )
        .join(" ") + ` L ${VIEW_W} ${VIEW_H} L 0 ${VIEW_H} Z`;
    return { band, d };
  });
})();

export function Ridgeline({ opacity = 0.55 }: { opacity?: number }) {
  const { ink } = useInk();
  return (
    <G opacity={opacity}>
      {RANGES.map((range) => (
        <Path
          key={range.band}
          d={range.d}
          fill={ink}
          /* Front bands are darker and more opaque; the ones behind fade into
             the air, which is the whole trick of aerial perspective. */
          opacity={0.14 + range.band * 0.1}
        />
      ))}
    </G>
  );
}

/** A bearing rose, for anything that navigates. */
export function Compass({ x = 850, y = 130, r = 92 }: { x?: number; y?: number; r?: number }) {
  const { accent } = useInk();
  const ticks = Array.from({ length: 16 }, (_, i) => (i * Math.PI * 2) / 16);
  return (
    <G opacity={0.6}>
      <Circle cx={x} cy={y} r={r} fill="none" stroke={accent} strokeWidth={1} opacity={0.6} />
      <Circle
        cx={x}
        cy={y}
        r={r * 0.72}
        fill="none"
        stroke={accent}
        strokeWidth={0.8}
        opacity={0.4}
      />
      {ticks.map((a, i) => (
        <Line
          key={i}
          x1={x + Math.sin(a) * r * (i % 4 === 0 ? 0.62 : 0.86)}
          y1={y - Math.cos(a) * r * (i % 4 === 0 ? 0.62 : 0.86)}
          x2={x + Math.sin(a) * r}
          y2={y - Math.cos(a) * r}
          stroke={accent}
          strokeWidth={i % 4 === 0 ? 1.2 : 0.7}
          opacity={i % 4 === 0 ? 0.7 : 0.4}
        />
      ))}
      <Path
        d={`M ${x} ${y - r * 0.58} L ${x + 9} ${y} L ${x} ${y + r * 0.58} L ${x - 9} ${y} Z`}
        fill="none"
        stroke={accent}
        strokeWidth={1}
      />
    </G>
  );
}

/* ── Structure ────────────────────────────────────────────────────────────
   Grids and schematics, for anything operational or engineered. */

export function BlueprintGrid({ step = 48, opacity = 0.4 }: { step?: number; opacity?: number }) {
  const { ink } = useInk();
  const cols = Math.ceil(VIEW_W / step);
  const rows = Math.ceil(VIEW_H / step);
  return (
    <G opacity={opacity}>
      {Array.from({ length: cols }, (_, i) => (
        <Line
          key={`v${i}`}
          x1={i * step}
          y1={0}
          x2={i * step}
          y2={VIEW_H}
          stroke={ink}
          strokeWidth={i % 5 === 0 ? 0.9 : 0.4}
          opacity={i % 5 === 0 ? 0.55 : 0.3}
        />
      ))}
      {Array.from({ length: rows }, (_, i) => (
        <Line
          key={`h${i}`}
          x1={0}
          y1={i * step}
          x2={VIEW_W}
          y2={i * step}
          stroke={ink}
          strokeWidth={i % 5 === 0 ? 0.9 : 0.4}
          opacity={i % 5 === 0 ? 0.55 : 0.3}
        />
      ))}
    </G>
  );
}

/** Corner brackets and a stamp block — the furniture of a classified document. */
export function DossierMarks() {
  const { accent } = useInk();
  const corner = (x: number, y: number, sx: number, sy: number) =>
    `M ${x + 34 * sx} ${y} L ${x} ${y} L ${x} ${y + 34 * sy}`;
  return (
    <G opacity={0.5}>
      {[
        corner(46, 46, 1, 1),
        corner(VIEW_W - 46, 46, -1, 1),
        corner(46, VIEW_H - 46, 1, -1),
        corner(VIEW_W - 46, VIEW_H - 46, -1, -1),
      ].map((d, i) => (
        <Path key={i} d={d} fill="none" stroke={accent} strokeWidth={1.4} />
      ))}
      <Rect
        x={VIEW_W - 208}
        y={VIEW_H - 108}
        width={150}
        height={34}
        fill="none"
        stroke={accent}
        strokeWidth={1}
        opacity={0.6}
      />
      <Line
        x1={VIEW_W - 196}
        y1={VIEW_H - 91}
        x2={VIEW_W - 70}
        y2={VIEW_H - 91}
        stroke={accent}
        strokeWidth={0.8}
        opacity={0.45}
      />
    </G>
  );
}

/** Traces and pads: an engineering board without being a literal circuit. */
export function Circuitry() {
  const { accent } = useInk();
  const traces = scatter(20260902, 16, (rand) => {
    const x = rand() * VIEW_W;
    const y = rand() * VIEW_H;
    const len = 60 + rand() * 190;
    const down = rand() > 0.5;
    return { x, y, len, down, pad: rand() > 0.55 };
  });
  return (
    <G opacity={0.6}>
      {traces.map((t, i) => (
        <G key={i}>
          <Path
            d={
              t.down
                ? `M ${t.x} ${t.y} h ${t.len * 0.5} l 18 18 h ${t.len * 0.5}`
                : `M ${t.x} ${t.y} h ${t.len * 0.5} l 18 -18 h ${t.len * 0.5}`
            }
            fill="none"
            stroke={accent}
            strokeWidth={1}
            opacity={0.5}
          />
          {t.pad && <Circle cx={t.x} cy={t.y} r={3} fill={accent} opacity={0.7} />}
        </G>
      ))}
    </G>
  );
}

/* ── Sky ──────────────────────────────────────────────────────────────────
   Orbits and stars, for time and for space. */

export function Orbits({ cx = 500, cy = 300 }: { cx?: number; cy?: number }) {
  const { ink, accent } = useInk();
  const rings = [120, 190, 268, 352, 444];
  return (
    <G opacity={0.62}>
      {rings.map((r, i) => (
        <Ellipse
          key={r}
          cx={cx}
          cy={cy}
          rx={r}
          ry={r * 0.42}
          fill="none"
          stroke={ink}
          strokeWidth={i === 1 ? 1.3 : 0.8}
          opacity={i === 1 ? 0.6 : 0.32}
          origin={`${cx}, ${cy}`}
          rotation={-14 + i * 3}
        />
      ))}
      {/* Two bodies on their paths, the only fixed points in the drawing. */}
      <Circle cx={cx + 190} cy={cy - 34} r={4} fill={accent} opacity={0.8} />
      <Circle cx={cx - 268} cy={cy + 52} r={2.6} fill={accent} opacity={0.55} />
    </G>
  );
}

export function StarField({ count = 46, opacity = 0.65 }: { count?: number; opacity?: number }) {
  const { ink } = useInk();
  const stars = scatter(20260903, count, (rand) => ({
    x: rand() * VIEW_W,
    y: rand() * VIEW_H,
    r: 0.5 + rand() * 1.5,
    o: 0.25 + rand() * 0.6,
  }));
  return (
    <G opacity={opacity}>
      {stars.map((s, i) => (
        <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill={ink} opacity={s.o} />
      ))}
    </G>
  );
}

/** Sound as concentric arcs rising from the foot of the frame. */
export function SoundWaves({ cx = 500, cy = 640 }: { cx?: number; cy?: number }) {
  const { accent } = useInk();
  return (
    <G opacity={0.6}>
      {[110, 175, 245, 320, 400, 486].map((r, i) => (
        <Circle
          key={r}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={accent}
          strokeWidth={i % 2 === 0 ? 1.2 : 0.7}
          opacity={0.55 - i * 0.06}
        />
      ))}
    </G>
  );
}

/* ── Architecture ─────────────────────────────────────────────────────────
   Buildings, arches and racks — the silhouettes that place a scene. */

/** An abstract financial district: glass towers, no landmark. */
export function Skyline({ opacity = 0.45 }: { opacity?: number }) {
  const { ink, accent } = useInk();
  const towers = scatter(20260904, 22, (rand, i) => {
    const w = 26 + rand() * 44;
    return { x: i * 46 - 10, w, h: 90 + rand() * 300, windows: rand() > 0.35, lit: rand() };
  });
  return (
    <G opacity={opacity}>
      {towers.map((t, i) => (
        <G key={i}>
          <Rect x={t.x} y={VIEW_H - t.h} width={t.w} height={t.h} fill={ink} opacity={0.5} />
          {t.windows &&
            Array.from({ length: Math.floor(t.h / 26) }, (_, r) => (
              <Rect
                key={r}
                x={t.x + 6}
                y={VIEW_H - t.h + 12 + r * 26}
                width={t.w - 12}
                height={5}
                fill={t.lit > 0.7 && r % 3 === 0 ? accent : ink}
                opacity={t.lit > 0.7 && r % 3 === 0 ? 0.5 : 0.22}
              />
            ))}
        </G>
      ))}
    </G>
  );
}

/** Gothic arcading — a cloister wall, for the journal's night. */
export function GothicArches({ opacity = 0.7 }: { opacity?: number }) {
  const { ink } = useInk();
  const bays = [70, 260, 450, 640, 830];
  return (
    <G opacity={opacity}>
      {bays.map((x) => (
        <G key={x}>
          {/* A pointed arch: two arcs meeting at the apex. */}
          <Path
            d={`M ${x} ${VIEW_H} L ${x} 300 Q ${x + 60} 170 ${x + 120} 300 L ${x + 120} ${VIEW_H}`}
            fill="none"
            stroke={ink}
            strokeWidth={1.2}
            opacity={0.6}
          />
          <Path
            d={`M ${x + 18} ${VIEW_H} L ${x + 18} 312 Q ${x + 60} 210 ${x + 102} 312 L ${x + 102} ${VIEW_H}`}
            fill="none"
            stroke={ink}
            strokeWidth={1.2}
            opacity={0.3}
          />
          <Circle
            cx={x + 60}
            cy={268}
            r={13}
            fill="none"
            stroke={ink}
            strokeWidth={0.9}
            opacity={0.45}
          />
        </G>
      ))}
    </G>
  );
}

/** Velvet folds, for the cinema. */
export function Curtain({ opacity = 0.4 }: { opacity?: number }) {
  const { ink } = useInk();
  const folds = Array.from({ length: 26 }, (_, i) => i * 40);
  return (
    <G opacity={opacity}>
      {folds.map((x, i) => (
        <Path
          key={x}
          d={`M ${x} 0 Q ${x + 20} ${VIEW_H / 2} ${x + (i % 2 ? 10 : -10)} ${VIEW_H}`}
          stroke={ink}
          strokeWidth={i % 3 === 0 ? 12 : 5}
          fill="none"
          opacity={i % 3 === 0 ? 0.24 : 0.13}
        />
      ))}
    </G>
  );
}

/** Hanging rails, for the wardrobe. */
export function Racks({ opacity = 0.62 }: { opacity?: number }) {
  const { ink } = useInk();
  const rails = [180, 380];
  return (
    <G opacity={opacity}>
      {rails.map((y) => (
        <G key={y}>
          <Line x1={80} y1={y} x2={VIEW_W - 80} y2={y} stroke={ink} strokeWidth={2} opacity={0.55} />
          {scatter(20260905 + y, 26, (rand, i) => ({
            x: 96 + i * 30 + rand() * 8,
            w: 16 + rand() * 12,
            h: 90 + rand() * 60,
          })).map((g, i) => (
            <Path
              key={i}
              d={`M ${g.x} ${y} l ${-g.w / 2} ${g.h * 0.22} l ${g.w * 0.16} ${g.h * 0.78} l ${g.w * 0.68} 0 l ${g.w * 0.16} ${-g.h * 0.78} Z`}
              fill="none"
              stroke={ink}
              strokeWidth={0.8}
              opacity={0.3}
            />
          ))}
        </G>
      ))}
    </G>
  );
}

/** Ring ropes, for the gym. */
export function RingRopes({ opacity = 0.62 }: { opacity?: number }) {
  const { ink, accent } = useInk();
  return (
    <G opacity={opacity}>
      {[190, 290, 390].map((y, i) => (
        <Line
          key={y}
          x1={-20}
          y1={y + i * 6}
          x2={VIEW_W + 20}
          y2={y - i * 6}
          stroke={accent}
          strokeWidth={4}
          opacity={0.35}
        />
      ))}
      {[60, 500, 940].map((x) => (
        <Line key={x} x1={x} y1={130} x2={x} y2={470} stroke={ink} strokeWidth={7} opacity={0.28} />
      ))}
    </G>
  );
}

/* ── Data ─────────────────────────────────────────────────────────────────
   Networks and markets. */

/** A knowledge network: nodes reaching for their two nearest neighbours. */
export function NodeNetwork({ count = 26, opacity = 0.7 }: { count?: number; opacity?: number }) {
  const { ink, accent } = useInk();
  const nodes = scatter(20260906, count, (rand, i) => ({
    id: i,
    x: rand() * VIEW_W,
    y: rand() * VIEW_H,
    r: 1.4 + rand() * 2.6,
    hot: rand() > 0.78,
  }));

  const seen = new Set<string>();
  const links: { a: (typeof nodes)[number]; b: (typeof nodes)[number] }[] = [];
  for (const node of nodes) {
    const near = nodes
      .filter((n) => n.id !== node.id)
      .map((n) => ({ n, d: Math.hypot(n.x - node.x, n.y - node.y) }))
      .sort((p, q) => p.d - q.d)
      .slice(0, 2);
    for (const { n } of near) {
      const key = node.id < n.id ? `${node.id}-${n.id}` : `${n.id}-${node.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      links.push({ a: node, b: n });
    }
  }

  return (
    <G opacity={opacity}>
      <G opacity={0.42}>
        {links.map((l, i) => (
          <Line
            key={i}
            x1={l.a.x}
            y1={l.a.y}
            x2={l.b.x}
            y2={l.b.y}
            stroke={ink}
            strokeWidth={0.7}
          />
        ))}
      </G>
      {nodes.map((n) => (
        <Circle
          key={n.id}
          cx={n.x}
          cy={n.y}
          r={n.r}
          fill={n.hot ? accent : ink}
          opacity={n.hot ? 0.85 : 0.5}
        />
      ))}
    </G>
  );
}

/** Candlesticks and a trend line — a market, not a terminal. */
export function MarketChart({ opacity = 0.45 }: { opacity?: number }) {
  const { ink, accent } = useInk();
  const bars = scatter(20260907, 34, (rand, i) => {
    const mid = 420 - i * 5 - rand() * 40;
    const body = 14 + rand() * 46;
    return { x: 40 + i * 28, mid, body, wick: body + 16 + rand() * 30, up: rand() > 0.42 };
  });
  return (
    <G opacity={opacity}>
      {bars.map((b, i) => (
        <G key={i} opacity={0.55}>
          <Line
            x1={b.x}
            y1={b.mid - b.wick / 2}
            x2={b.x}
            y2={b.mid + b.wick / 2}
            stroke={ink}
            strokeWidth={0.8}
            opacity={0.5}
          />
          <Rect
            x={b.x - 5}
            y={b.mid - b.body / 2}
            width={10}
            height={b.body}
            fill={b.up ? accent : ink}
            opacity={b.up ? 0.45 : 0.3}
          />
        </G>
      ))}
    </G>
  );
}

/* ── Paper and light ──────────────────────────────────────────────────────
   The finishing layers most scenes end with. */

/**
 * Dust in a beam.
 *
 * The web animates each mote's opacity on its own delay. Doing that here would
 * be twenty-six driven values on the UI thread for something nobody looks at
 * directly, so the motes are dealt into three groups and the *group* drifts —
 * same effect at a ninth of the cost. The animation itself lives in
 * `CinematicBackground`, which is the only thing that knows the motion setting.
 */
export function dustGroups(count: number) {
  const motes = scatter(20260908, count, (rand) => ({
    x: rand() * VIEW_W,
    y: rand() * VIEW_H,
    r: 0.9 + rand() * 2.1,
    band: Math.floor(rand() * 3),
  }));
  return [0, 1, 2].map((band) => motes.filter((m) => m.band === band));
}

export function DustGroup({ motes }: { motes: { x: number; y: number; r: number }[] }) {
  const { accent } = useInk();
  return (
    <G>
      {motes.map((m, i) => (
        <Circle key={i} cx={m.x} cy={m.y} r={m.r} fill={accent} opacity={0.35} />
      ))}
    </G>
  );
}

/** Torn edges and rule lines: a page rather than a panel. */
export function PaperLines({ opacity = 0.35 }: { opacity?: number }) {
  const { ink, accent } = useInk();
  return (
    <G opacity={opacity}>
      {Array.from({ length: 16 }, (_, i) => (
        <Line
          key={i}
          x1={120}
          y1={90 + i * 32}
          x2={VIEW_W - 120}
          y2={90 + i * 32}
          stroke={ink}
          strokeWidth={0.6}
          opacity={0.28}
        />
      ))}
      <Line x1={168} y1={40} x2={168} y2={VIEW_H - 40} stroke={accent} strokeWidth={1} opacity={0.35} />
    </G>
  );
}

/** Chalk working: a dot lattice with construction lines through it. */
export function Equations({ opacity = 0.62 }: { opacity?: number }) {
  const { ink, accent } = useInk();
  const marks = scatter(20260909, 30, (rand) => ({
    x: rand() * VIEW_W,
    y: rand() * VIEW_H,
    len: 20 + rand() * 70,
    angle: rand() * 180,
  }));
  return (
    <G opacity={opacity}>
      {marks.map((m, i) => (
        <G key={i} origin={`${m.x}, ${m.y}`} rotation={m.angle} opacity={0.32}>
          <Line x1={m.x} y1={m.y} x2={m.x + m.len} y2={m.y} stroke={ink} strokeWidth={0.7} />
          <Circle cx={m.x} cy={m.y} r={1.6} fill={accent} opacity={0.6} />
        </G>
      ))}
    </G>
  );
}

/** Rain, for a city at night. Static streaks, not an animation. */
export function Rain({ opacity = 0.3 }: { opacity?: number }) {
  const { ink } = useInk();
  const drops = scatter(20260910, 60, (rand) => ({
    x: rand() * VIEW_W,
    y: rand() * VIEW_H,
    len: 12 + rand() * 34,
  }));
  return (
    <G opacity={opacity}>
      {drops.map((d, i) => (
        <Line
          key={i}
          x1={d.x}
          y1={d.y}
          x2={d.x - 7}
          y2={d.y + d.len}
          stroke={ink}
          strokeWidth={0.7}
          opacity={0.4}
        />
      ))}
    </G>
  );
}
