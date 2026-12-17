/* Draws a block-print style pattern as SVG, so the example has pictures without an image model.
   The same seed always makes the same picture. */

const PALETTES: Record<string, [string, string, string, string]> = {
  indigo: ["#1f2a5c", "#e9e4d8", "#4a6fb5", "#c9a227"],
  madder: ["#8c2f2b", "#f3e6d4", "#d2763b", "#2e3a2f"],
  sage: ["#dfe6d6", "#3f5a3c", "#a8b89a", "#b5523b"],
  night: ["#121826", "#e8d9b5", "#5f7fbf", "#c2553f"],
};

function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function drawArt(seed: number, style: string, w: number, h: number) {
  const r = rng(seed);
  const [bg, fg, a, b] = PALETTES[style] ?? PALETTES.indigo;
  const size = 40 + Math.floor(r() * 30);
  const petals = 5 + Math.floor(r() * 4);
  const shapes: string[] = [];
  for (let y = size / 2; y < h + size; y += size) {
    for (let x = (Math.floor(y / size) % 2) * (size / 2); x < w + size; x += size) {
      const c = r() > 0.7 ? a : fg;
      const rr = size * (0.18 + r() * 0.08);
      for (let p = 0; p < petals; p++) {
        const ang = (Math.PI * 2 * p) / petals;
        shapes.push(`<ellipse cx="${(x + Math.cos(ang) * rr).toFixed(1)}" cy="${(y + Math.sin(ang) * rr).toFixed(1)}" rx="${(rr * 0.55).toFixed(1)}" ry="${(rr * 0.3).toFixed(1)}" transform="rotate(${((ang * 180) / Math.PI).toFixed(0)} ${(x + Math.cos(ang) * rr).toFixed(1)} ${(y + Math.sin(ang) * rr).toFixed(1)})" fill="${c}" opacity="0.9"/>`);
      }
      shapes.push(`<circle cx="${x}" cy="${y}" r="${(rr * 0.35).toFixed(1)}" fill="${b}"/>`);
    }
  }
  const border = `<rect x="6" y="6" width="${w - 12}" height="${h - 12}" fill="none" stroke="${fg}" stroke-width="3" stroke-dasharray="2 6"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${shapes.join("")}${border}</svg>`;
}

export const toDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
