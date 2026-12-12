/**
 * "Neo-Baghdad" skyline: a procedurally generated SVG city with Baghdad's
 * telecom tower, holo signs and blinking aviation lights. Generated once at
 * module load from a fixed seed, so the server and client markup are
 * identical and nothing runs in the browser.
 */

const W = 1600;
const H = 440;
/**
 * How far the city runs past each side of the 1600-unit core. The city SVGs
 * use `slice`, which scales by height as long as the viewBox is wider than
 * the screen strip; a 4400 x 440 box keeps that true up to a 10:1 strip
 * (beyond any 32:9 monitor), so tall buildings are never cropped at the top
 * and wide screens see more city instead of a zoomed-in one.
 */
const EXT = 1400;
const CITY_X = -EXT;
const CITY_W = W + 2 * EXT;

type Top = "flat" | "step" | "slant" | "spire";

type Building = {
  x: number;
  w: number;
  h: number;
  top: Top;
  antenna: number;
  blink: boolean;
  pattern: string;
  delay: number;
};

type LayerSpec = {
  seed: number;
  minW: number;
  maxW: number;
  minH: number;
  maxH: number;
  gap: number;
  patterns: string[];
  antennaChance: number;
};

function rng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function lerp(min: number, max: number, t: number) {
  return Math.round(min + (max - min) * t);
}

const TOPS: Top[] = ["flat", "flat", "step", "slant", "spire", "step"];

/**
 * Lays buildings edge to edge from `start` towards `end` (leftwards when
 * `end` < `start`). Returns where the next building would start.
 */
function buildRun(
  spec: LayerSpec,
  seed: number,
  start: number,
  end: number,
): { buildings: Building[]; next: number } {
  const random = rng(seed);
  const dir = end >= start ? 1 : -1;
  const buildings: Building[] = [];
  let x = start;
  while (dir > 0 ? x < end : x > end) {
    const w = lerp(spec.minW, spec.maxW, random());
    const h = lerp(spec.minH, spec.maxH, random() ** 1.4);
    const hasAntenna = random() < spec.antennaChance;
    buildings.push({
      x: dir > 0 ? x : x - w,
      w,
      h,
      top: TOPS[Math.floor(random() * TOPS.length)],
      antenna: hasAntenna ? lerp(10, 34, random()) : 0,
      blink: hasAntenna && random() < 0.7,
      pattern: spec.patterns[Math.floor(random() * spec.patterns.length)],
      delay: Math.round(random() * 2400),
    });
    x += dir * (w + (random() < 0.22 ? lerp(4, spec.gap, random()) : 0));
  }
  return { buildings, next: x };
}

/**
 * The 1600-unit core is generated exactly as before (same seed, same start),
 * so the familiar view on a 16:9 screen is unchanged; the extensions on each
 * side use their own seeds.
 */
function buildLayer(spec: LayerSpec): Building[] {
  const core = buildRun(spec, spec.seed, -30, W + 30);
  const right = buildRun(spec, spec.seed + 1000, core.next, W + EXT + 30);
  const left = buildRun(spec, spec.seed + 2000, -30, -EXT - 30);
  return [...left.buildings.reverse(), ...core.buildings, ...right.buildings];
}

type WindowCell = { x: number; y: number; o: number };

function windowPattern(seed: number, density: number): WindowCell[] {
  const random = rng(seed);
  const cells: WindowCell[] = [];
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 5; col++) {
      if (random() < density) {
        cells.push({
          x: col * 8 + 2,
          y: row * 9 + 3,
          o: Math.round((0.35 + random() * 0.65) * 100) / 100,
        });
      }
    }
  }
  return cells;
}

const PATTERNS = [
  { id: "sky-w-far", color: "#6f86ff", cells: windowPattern(3, 0.28) },
  { id: "sky-w-warm", color: "#ffd65a", cells: windowPattern(11, 0.34) },
  { id: "sky-w-cyan", color: "#7ff6ff", cells: windowPattern(19, 0.3) },
  { id: "sky-w-red", color: "#ff6b5e", cells: windowPattern(27, 0.18) },
];

const LAYERS = {
  far: buildLayer({
    seed: 7,
    minW: 26,
    maxW: 66,
    minH: 110,
    maxH: 290,
    gap: 18,
    patterns: ["sky-w-far"],
    antennaChance: 0.25,
  }),
  mid: buildLayer({
    seed: 21,
    minW: 36,
    maxW: 92,
    minH: 70,
    maxH: 220,
    gap: 30,
    patterns: ["sky-w-warm", "sky-w-cyan", "sky-w-warm"],
    antennaChance: 0.3,
  }),
  near: buildLayer({
    seed: 42,
    minW: 56,
    maxW: 140,
    minH: 34,
    maxH: 120,
    gap: 24,
    patterns: ["sky-w-red", "sky-w-warm"],
    antennaChance: 0.2,
  }),
};

function shape(b: Building): string {
  const y = H - b.h;
  const r = b.x + b.w;
  switch (b.top) {
    case "slant":
      return `M${b.x} ${H}V${y + Math.min(18, b.h * 0.2)}L${r} ${y}V${H}Z`;
    case "step": {
      const inset = Math.round(b.w * 0.18);
      const stepH = Math.min(22, Math.round(b.h * 0.16));
      return `M${b.x} ${H}V${y + stepH}H${b.x + inset}V${y}H${r - inset}V${y + stepH}H${r}V${H}Z`;
    }
    case "spire": {
      const mid = b.x + b.w / 2;
      return `M${b.x} ${H}V${y}H${mid - 4}L${mid} ${y - 16}L${mid + 4} ${y}H${r}V${H}Z`;
    }
    default:
      return `M${b.x} ${H}V${y}H${r}V${H}Z`;
  }
}

function Layer({
  buildings,
  className,
}: {
  buildings: Building[];
  className: string;
}) {
  return (
    <g className={className}>
      {buildings.map((b) => {
        const y = H - b.h;
        const tip = b.x + b.w / 2;
        return (
          // Runs never overlap, so x is unique within a layer.
          <g key={b.x}>
            <path className="sky-body" d={shape(b)} />
            <rect
              x={b.x + 4}
              y={y + 10}
              width={Math.max(0, b.w - 8)}
              height={Math.max(0, b.h - 10)}
              fill={`url(#${b.pattern})`}
            />
            {b.antenna ? (
              <line
                className="sky-mast"
                x1={tip}
                x2={tip}
                y1={y - (b.top === "spire" ? 16 : 0)}
                y2={y - b.antenna}
              />
            ) : null}
            {b.blink ? (
              <circle
                className="sky-blink"
                cx={tip}
                cy={y - b.antenna}
                r={1.8}
                style={{ animationDelay: `${b.delay}ms` }}
              />
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/** x offsets of the window slits around the tower head. */
const HEAD_SLITS = [-18, -12, -6, 0, 6, 12, 18];

/**
 * Baghdad Tower, stylised and centred on x = 0: a tapering shaft on a flared
 * foot, a funnel collar under the tall multi-deck head (restaurant and
 * observation levels), a narrower top deck, and a stepped antenna mast.
 * Kept within ±24 units so it fits the gap beside the hero content.
 */
function BaghdadTower() {
  return (
    <g className="sky-landmark">
      {/* Shaft with a flared foot. */}
      <path
        className="sky-body"
        d={`M-17 ${H}C-9 ${H - 14} -7 ${H - 40} -7 ${H - 70}L-5 ${H - 262}H5L7 ${H - 70}C7 ${H - 40} 9 ${H - 14} 17 ${H}Z`}
      />
      {/* Funnel collar flaring out to the head. */}
      <path
        className="sky-body"
        d={`M-5 ${H - 260}C-10 ${H - 268} -20 ${H - 276} -23 ${H - 284}H23C20 ${H - 276} 10 ${H - 268} 5 ${H - 260}Z`}
      />
      {/* Head: restaurant and observation decks. */}
      <rect className="sky-body" x={-23} y={H - 330} width={46} height={46} />
      <rect className="sky-ring" x={-22} y={H - 292} width={44} height={2.5} />
      {HEAD_SLITS.map((x) => (
        <rect
          className="sky-slit"
          height={7}
          key={x}
          width={2.4}
          x={x - 1.2}
          y={H - 305}
        />
      ))}
      <rect className="sky-ring" x={-22} y={H - 313} width={44} height={2} />
      <rect
        className="sky-ring sky-ring--dim"
        x={-22}
        y={H - 322}
        width={44}
        height={2}
      />
      {/* Top deck, cap and stepped antenna. */}
      <rect className="sky-body" x={-15} y={H - 342} width={30} height={12} />
      <path
        className="sky-body"
        d={`M-15 ${H - 342}L-9 ${H - 350}H9L15 ${H - 342}Z`}
      />
      <rect className="sky-body" x={-3.5} y={H - 378} width={7} height={28} />
      <rect className="sky-body" x={-1.8} y={H - 404} width={3.6} height={26} />
      <line className="sky-mast" x1={0} x2={0} y1={H - 404} y2={H - 424} />
      <circle
        className="sky-blink"
        cx={0}
        cy={H - 424}
        r={2.4}
        style={{ animationDelay: "300ms" }}
      />
      <circle
        className="sky-blink"
        cx={0}
        cy={H - 379}
        r={1.6}
        style={{ animationDelay: "1500ms" }}
      />
    </g>
  );
}

function HoloSign({
  x,
  y,
  w,
  h,
  label,
  tone,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  tone: "yellow" | "cyan" | "red";
}) {
  const vertical = h > w;
  return (
    <g className={`sky-holo sky-holo--${tone}`}>
      <rect x={x} y={y} width={w} height={h} />
      <text
        x={x + w / 2}
        y={y + h / 2}
        textAnchor="middle"
        dominantBaseline="central"
        transform={
          vertical ? `rotate(90 ${x + w / 2} ${y + h / 2})` : undefined
        }
      >
        {label}
      </text>
    </g>
  );
}

/**
 * Sign-carrying buildings, drawn on their own so every sign has a building
 * under it. Left to right in order of importance: when the margin is narrow
 * only the left end shows.
 */
const SIGN_TOWERS = [
  { x: 2, w: 84, h: 220, pattern: "sky-w-warm" },
  { x: 100, w: 62, h: 292, pattern: "sky-w-cyan" },
  { x: 172, w: 80, h: 180, pattern: "sky-w-warm" },
];

function SignBlock() {
  return (
    <g className="sky-landmark">
      {SIGN_TOWERS.map((tower) => (
        <g key={tower.x}>
          <path
            className="sky-body"
            d={`M${tower.x} ${H}V${H - tower.h}H${tower.x + tower.w}V${H}Z`}
          />
          <rect
            x={tower.x + 4}
            y={H - tower.h + 10}
            width={tower.w - 8}
            height={tower.h - 10}
            fill={`url(#${tower.pattern})`}
          />
        </g>
      ))}
      <line className="sky-mast" x1={131} x2={131} y1={H - 292} y2={H - 322} />
      <circle
        className="sky-blink"
        cx={131}
        cy={H - 322}
        r={1.8}
        style={{ animationDelay: "900ms" }}
      />
      <HoloSign x={10} y={H - 206} w={64} h={26} label="AXG" tone="yellow" />
      <HoloSign x={118} y={H - 264} w={26} h={74} label="NODE" tone="cyan" />
      <HoloSign x={183} y={H - 160} w={58} h={22} label="BGD-07" tone="red" />
    </g>
  );
}

/**
 * The skyline is split into layers. The city (back and front) fills the
 * width with `slice`, so where any one spot lands depends on the screen's
 * aspect ratio; that is fine for anonymous buildings but not for landmarks.
 * Baghdad Tower and the sign block are separate SVGs that CSS anchors to
 * the hero's layout (see .sky-tower / .sky-signs in hero.css), so they stay
 * in the gaps beside the content on every screen. They sit between the back
 * and front city layers to keep the depth.
 */
export function Skyline() {
  return (
    <>
      <svg
        aria-hidden="true"
        className="sky sky--back"
        focusable="false"
        preserveAspectRatio="xMidYMax slice"
        viewBox={`${CITY_X} 0 ${CITY_W} ${H}`}
      >
        <defs>
          {PATTERNS.map((pattern) => (
            <pattern
              key={pattern.id}
              id={pattern.id}
              width={40}
              height={54}
              patternUnits="userSpaceOnUse"
            >
              {pattern.cells.map((cell) => (
                <rect
                  key={`${cell.x}-${cell.y}`}
                  x={cell.x}
                  y={cell.y}
                  width={3}
                  height={4}
                  fill={pattern.color}
                  opacity={cell.o}
                />
              ))}
            </pattern>
          ))}
          {/* The same 1120 x 308 ellipse the glow always had, now in user
              space: it reaches zero well inside the box on every side, so
              no edge of it can ever show as a line. */}
          <radialGradient
            id="sky-glow"
            cx={W / 2}
            cy={H}
            gradientTransform={`translate(0 ${H}) scale(1 0.275) translate(0 ${-H})`}
            gradientUnits="userSpaceOnUse"
            r={1120}
          >
            <stop offset="0%" stopColor="#ff2a4a" stopOpacity="0.32" />
            <stop offset="45%" stopColor="#ff6b5e" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#ff6b5e" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sky-haze" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#05060a" stopOpacity="0" />
            <stop offset="100%" stopColor="#05060a" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="sky-fog" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#05060a" stopOpacity="0" />
            <stop offset="70%" stopColor="#05060a" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#05060a" stopOpacity="1" />
          </linearGradient>
        </defs>

        <rect
          x={CITY_X}
          y={0}
          width={CITY_W}
          height={H}
          fill="url(#sky-glow)"
        />
        <Layer buildings={LAYERS.far} className="sky-layer sky-layer--far" />
        <rect
          x={CITY_X}
          y={H - 240}
          width={CITY_W}
          height={240}
          fill="url(#sky-haze)"
        />
        <Layer buildings={LAYERS.mid} className="sky-layer sky-layer--mid" />
      </svg>

      <svg
        aria-hidden="true"
        className="sky-tower"
        focusable="false"
        preserveAspectRatio="xMidYMax meet"
        viewBox={`-40 0 80 ${H}`}
      >
        <BaghdadTower />
      </svg>

      <svg
        aria-hidden="true"
        className="sky-signs"
        focusable="false"
        preserveAspectRatio="xMidYMax meet"
        viewBox={`0 0 258 ${H}`}
      >
        <SignBlock />
      </svg>

      <svg
        aria-hidden="true"
        className="sky sky--front"
        focusable="false"
        preserveAspectRatio="xMidYMax slice"
        viewBox={`${CITY_X} 0 ${CITY_W} ${H}`}
      >
        <rect
          x={CITY_X}
          y={H - 170}
          width={CITY_W}
          height={170}
          fill="url(#sky-haze)"
        />
        <Layer buildings={LAYERS.near} className="sky-layer sky-layer--near" />
        <rect
          x={CITY_X}
          y={H - 120}
          width={CITY_W}
          height={120}
          fill="url(#sky-fog)"
        />
      </svg>
    </>
  );
}
