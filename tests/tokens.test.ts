import { describe, expect, it } from "vitest";
import { dark, light } from "../scripts/tokens.mjs";

const lin = (c: number) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const lum = (hex: string) => {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// [foreground, background, minimum]: 4.5 for text, 3 for control borders, focus rings and chart marks.
const PAIRS: [string, string, number][] = [
  ["ink", "bg", 4.5],
  ["ink", "surface", 4.5],
  ["ink", "surface-2", 4.5],
  ["ink-2", "bg", 4.5],
  ["ink-2", "surface", 4.5],
  ["ink-2", "surface-2", 4.5],
  ["ink-2", "side-bg", 4.5],
  ["fill-ink", "fill", 4.5],
  ["accent", "bg", 4.5],
  ["accent", "surface", 4.5],
  ["accent", "accent-soft", 4.5],
  ["accent-ink", "accent", 4.5],
  ["danger", "surface", 4.5],
  ["danger", "danger-soft", 4.5],
  ["danger-ink", "danger", 4.5],
  ["success", "surface", 4.5],
  ["success", "success-soft", 4.5],
  ["warning", "surface", 4.5],
  ["warning", "warning-soft", 4.5],
  ["ink", "side-bg", 4.5],
  ["control-line", "bg", 3],
  ["control-line", "surface", 3],
  ["accent", "side-bg", 3],
  ["chart-1", "surface", 3],
  ["chart-2", "surface", 3],
  ["chart-3", "surface", 3],
  ["chart-4", "surface", 3],
  ["chart-5", "surface", 3],
  ["ai-panel-ink", "ai-panel-source", 4.5],
  ["ai-panel-ink", "ai-panel-confidence", 4.5],
  ["ai-panel-ink", "ai-panel-approve", 4.5],
  ["ai-panel-ink", "ai-panel-prompts", 4.5],
  ["bubble-ink", "bubble", 4.5],
  ["ai-from", "surface", 3],
  ["ink-3", "surface", 4.5],
  ["ink-3", "bg", 4.5],
  ["ink-3", "surface-2", 4.5],
  ["ink-2", "surface-2", 4.5],
  ["rating", "surface", 3],
  ["rating", "bg", 3],
  ["success-ink", "success", 4.5],
  ["warning-ink", "warning", 4.5],
  ["info", "surface", 4.5],
  ["info", "info-soft", 4.5],
  ["info-ink", "info", 4.5],
  ["ink", "surface-sunken", 4.5],
  ["ink-2", "surface-sunken", 4.5],
  ["ink", "surface-overlay", 4.5],
  ["ink-2", "surface-overlay", 4.5],
  ["ink", "overlay-hover", 4.5],
  ["ink", "raised-hover", 4.5],
  ["accent", "surface-overlay", 4.5],
  ...(["primary", "secondary", "tertiary"] as const).flatMap((r): [string, string, number][] => [
    [`on-${r}`, r, 4.5],
    [`on-${r}`, `${r}-hover`, 4.5],
    [`on-${r}-container`, `${r}-container`, 4.5],
    [r, "bg", 4.5],
    [r, "surface", 4.5],
  ]),
];

describe("tokens", () => {
  for (const [mode, vars] of [["light", light], ["dark", dark]] as const) {
    it.each(PAIRS)(`${mode}: %s on %s is at least %d:1`, (fg, bg, min) => {
      expect(contrast(vars[fg], vars[bg])).toBeGreaterThanOrEqual(min);
    });
  }
  it("gives every light token a dark value", () => {
    expect(Object.keys(light).filter((k) => !(k in dark))).toEqual([]);
  });
});
