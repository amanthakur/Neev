// Neev's full palette: 27 colour families, A to Z, with 21 shades each (25 to 975): 567 colours.
// scripts/build.mjs turns it into --nv-<family>-<shade> variables and puts it in tokens.json.
//
// Every scale is made in OKLCH, so lightness steps look even and the same shade number looks
// equally strong in every family. Where Neev already uses a colour (the accent purple, the danger
// red…), that exact colour is pinned to the nearest shade, so the meaning tokens sit on the palette.

// The 11 core shades are made first; the 10 in-between shades (25, 150, 250 … 850, 975) are blended
// from their neighbours in OKLCH, so every core value stays exactly as it was.
export const CORE = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
export const SHADES = [25, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950, 975];

// OKLCH lightness for each shade, and how much of a family's chroma each shade carries.
const L = [0.975, 0.94, 0.885, 0.81, 0.71, 0.625, 0.55, 0.475, 0.405, 0.345, 0.26];
const C = [0.1, 0.24, 0.46, 0.7, 0.9, 1, 1, 0.94, 0.84, 0.72, 0.56];

// [hue, peak chroma, lift] — lift raises the middle shades for colours that only look rich when
// light (yellow, lime, amber), as the eye expects them.
const FAMILIES = {
  amber: { h: 75, c: 0.17, lift: 0.06, pin: ["#b47b00", "#9a5b00"] },
  azure: { h: 245, c: 0.15 },
  blue: { h: 255, c: 0.17, pin: ["#2f62a3"] },
  brown: { h: 55, c: 0.075 },
  chartreuse: { h: 114, c: 0.2, lift: 0.09 },
  cyan: { h: 215, c: 0.13 },
  emerald: { h: 165, c: 0.15, pin: ["#2f8f6f"] },
  fuchsia: { h: 320, c: 0.25 },
  gray: { h: 100, c: 0.003, fixed: true, pin: ["#fafafa", "#f3f3f3", "#e6e6e6", "#d6d6d5", "#8a8a8a", "#6a6a69", "#525251", "#2e2e2e"] },
  green: { h: 152, c: 0.16, pin: ["#177545"] },
  indigo: { h: 275, c: 0.19, pin: ["#4752b6"] },
  lime: { h: 128, c: 0.19, lift: 0.07 },
  magenta: { h: 338, c: 0.24 },
  mint: { h: 178, c: 0.11 },
  neutral: { h: 286, c: 0.006, fixed: true, pin: ["#fafafb", "#f4f4f6", "#ececef", "#dfdfe3", "#8e8e96", "#6a6a72", "#5c5c63", "#121214"] },
  olive: { h: 110, c: 0.07, lift: 0.02 },
  orange: { h: 52, c: 0.18 },
  pink: { h: 355, c: 0.19, pin: ["#d9609e"] },
  purple: { h: 305, c: 0.2, pin: ["#7a3fb8"] },
  red: { h: 27, c: 0.21, pin: ["#b3261e"] },
  rose: { h: 12, c: 0.2 },
  sky: { h: 235, c: 0.14 },
  slate: { h: 260, c: 0.03 },
  teal: { h: 190, c: 0.12 },
  vermilion: { h: 38, c: 0.2 },
  violet: { h: 290, c: 0.21, pin: ["#6440ad"] },
  yellow: { h: 95, c: 0.18, lift: 0.14 },
};

// ---- OKLCH <-> sRGB ----
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function oklchToRgb(l, c, h) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ].map(gam);
}

export function hexToOklch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363137081 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L_ = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C_ = Math.hypot(A, B);
  return { l: L_, c: C_, h: C_ < 1e-4 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

const inGamut = (rgb) => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);
const toHex = (rgb) => "#" + rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("");

/** The strongest colour at this lightness and hue that sRGB can show, up to the asked chroma. */
function fit(l, c, h) {
  let lo = 0;
  let hi = c;
  if (inGamut(oklchToRgb(l, c, h))) return toHex(oklchToRgb(l, c, h));
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklchToRgb(l, mid, h))) lo = mid;
    else hi = mid;
  }
  return toHex(oklchToRgb(l, lo, h));
}

function scale({ h, c, lift = 0, pin = [], fixed = false }) {
  // Lift is strongest at shade 400 and fades out toward both ends.
  const lifts = [0, 0.1, 0.35, 0.7, 1, 0.9, 0.6, 0.35, 0.15, 0.05, 0];
  const ls = L.map((l, i) => Math.min(0.985, l + lift * lifts[i]));
  const nearest = (target, taken) => {
    let best = -1;
    ls.forEach((l, i) => {
      if (!taken.has(i) && (best < 0 || Math.abs(l - target) < Math.abs(ls[best] - target))) best = i;
    });
    return best;
  };
  // The family takes its hue and strength from its first pinned colour, and the lightness curve
  // bends gently to pass through it, so the pinned shade sits in the scale without a jump.
  if (pin.length && !fixed) {
    const p = hexToOklch(pin[0]);
    const i = nearest(p.l, new Set());
    h = p.h;
    c = p.c / C[i];
    const d = p.l - ls[i];
    ls.forEach((_, j) => (ls[j] += d * ([1, 0.5, 0.2][Math.abs(j - i)] ?? 0)));
  }
  const out = ls.map((l, i) => fit(l, c * C[i], h));
  const taken = new Set();
  for (const hex of pin) {
    const i = nearest(hexToOklch(hex).l, taken);
    taken.add(i);
    out[i] = hex;
  }
  return expand(out);
}

/** From the 11 core shades to all 21: halfway blends between neighbours, plus an extra-light 25
 *  and an extra-dark 975 beyond the ends. */
function expand(core) {
  const k = core.map(hexToOklch);
  const mix = (a, b, t) => {
    // Hue of a near-grey is meaningless, so take the other one's.
    const ha = a.c < 0.01 ? b.h : a.h;
    const hb = b.c < 0.01 ? a.h : b.h;
    let d = hb - ha;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return fit(a.l + (b.l - a.l) * t, a.c + (b.c - a.c) * t, (ha + d * t + 360) % 360);
  };
  const out = { 25: fit(Math.min(0.992, k[0].l + 0.012), k[0].c * 0.5, k[0].h) };
  CORE.forEach((s, i) => {
    out[s] = core[i];
    if (i < CORE.length - 1) out[(s + CORE[i + 1]) / 2] = mix(k[i], k[i + 1], 0.5);
  });
  out[975] = fit(k[10].l - 0.07, k[10].c * 0.8, k[10].h);
  return Object.fromEntries(SHADES.map((s) => [s, out[s]]));
}

/** The colour wheel: three primaries, three secondaries mixed from them, and six tertiaries
 *  between those. Each points at the palette family that plays that part. */
export const WHEEL = {
  primary: { red: "red", yellow: "yellow", blue: "blue" },
  secondary: { orange: "orange", green: "green", violet: "violet" },
  tertiary: { "red-orange": "vermilion", "yellow-orange": "amber", "yellow-green": "chartreuse", "blue-green": "teal", "blue-violet": "indigo", "red-violet": "magenta" },
};

export const palette = Object.fromEntries(Object.entries(FAMILIES).map(([name, f]) => [name, scale(f)]));
