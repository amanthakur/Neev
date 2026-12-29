import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { dark, light, shared } from "../scripts/tokens.mjs";
import { contrast, resolve } from "../scripts/color.mjs";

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
  // Text fields, checkboxes and switches sit on every one of these.
  ["control-line", "surface", 3],
  ["control-line", "surface-2", 3],
  ["control-line", "surface-sunken", 3],
  ["control-line", "surface-raised", 3],
  ["control-line", "surface-overlay", 3],
  ["control-line", "side-bg", 3],
  ["accent", "side-bg", 3],
  ["chart-1", "surface", 3],
  ["chart-2", "surface", 3],
  ["chart-3", "surface", 3],
  ["chart-4", "surface", 3],
  ["chart-5", "surface", 3],
  ["bubble-ink", "bubble", 4.5],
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
];

describe("tokens", () => {
  for (const [mode, vars] of [["light", light], ["dark", dark]] as const) {
    it.each(PAIRS)(`${mode}: %s on %s is at least %d:1`, (fg, bg, min) => {
      expect(contrast(resolve(vars[fg], vars), resolve(vars[bg], vars))).toBeGreaterThanOrEqual(min);
    });
  }
  // Rebranding is one token. These are strong and pale brand colours people might bring.
  it.each([["#0f766e", "#5eead4"], ["#1d4ed8", "#93b4ff"], ["#c2410c", "#fdba74"], ["#be123c", "#fda4af"], ["#15803d", "#86efac"]])("follows a new accent: %s and %s", (day, night) => {
    for (const vars of [{ ...light, accent: day }, { ...dark, accent: night }] as Record<string, string>[]) {
      expect(resolve(vars["chart-1"], vars)).toBe(vars.accent);
      expect(contrast(vars.accent, resolve(vars["accent-soft"], vars))).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("sets every token made of other colours again in the dark", () => {
    const themed = new Set(Object.keys(light));
    const stuck = Object.entries(shared).filter(([, v]) => [...String(v).matchAll(/var\(--nv-([\w-]+)\)/g)].some((m) => themed.has(m[1])));
    expect(stuck.map(([k]) => k)).toEqual([]);
  });
  it("draws every text field with the 3:1 line", () => {
    const css = readdirSync("src/styles").map((f) => readFileSync(`src/styles/${f}`, "utf8")).join("\n");
    for (const field of [".nv-field", ".nv-picker__field", ".nv-token-input", ".nv-number", ".nv-code-input__box"]) {
      const rule = css.match(new RegExp(`(?:^|\\n)\\${field} \\{([^}]*border:[^}]*)\\}`))?.[1];
      expect(rule, field).toContain("var(--nv-control-line)");
    }
  });
  it("gives every light token a dark value", () => {
    expect(Object.keys(light).filter((k) => !(k in dark))).toEqual([]);
  });
});
