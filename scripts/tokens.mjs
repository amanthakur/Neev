// Neev's design tokens. scripts/build.mjs turns this file into dist/tokens.css; the tests check the
// contrast of every pair that is used for text, controls or charts. Names follow the portfolio's
// design system (https://www.amanux.online/design-system/), with an --nv- prefix.
import { palette as p } from "./palette.mjs";

// Brand roles. Primary is Neev's purple, secondary its indigo, tertiary the pink of the block
// print. Each role has a strong colour, text on it, a soft container, text in the container,
// and a hover. Light mode uses dark shades; dark mode uses light shades on deep containers.
const ROLES = { primary: "purple", secondary: "indigo", tertiary: "pink" };
const roles = (mode) =>
  Object.fromEntries(
    Object.entries(ROLES).flatMap(([role, f]) =>
      mode === "light"
        ? [
            [role, p[f][700]],
            [`on-${role}`, "#ffffff"],
            [`${role}-hover`, p[f][750]],
            [`${role}-container`, p[f][100]],
            [`on-${role}-container`, p[f][900]],
          ]
        : [
            [role, p[f][300]],
            [`on-${role}`, p[f][975]],
            [`${role}-hover`, p[f][250]],
            [`${role}-container`, p[f][850]],
            [`on-${role}-container`, p[f][100]],
          ],
    ),
  );

// Tokens made of other tokens. They have to be set again wherever the theme changes, or a dark
// section on a light page would keep the values worked out for light.
const derived = {
  "focus-ring": "0 0 0 2px var(--nv-bg), 0 0 0 4px var(--nv-accent)",
  // Elevation shadows by role. They always pair with the surface of the same name.
  "shadow-raised": "var(--nv-e1)",
  "shadow-overlay": "var(--nv-e3)",
};

export const light = {
  ...derived,
  ...roles("light"),
  bg: "#ffffff", // the page
  surface: "#ffffff", // cards, panels, menus
  "surface-2": "#f4f4f6", // tracks, quiet fills
  // Three levels of text: primary for content, secondary for descriptions and labels, tertiary for
  // hints, timestamps and icons. All three pass 4.5:1 on every surface.
  ink: "#121214",
  "ink-2": "#5c5c63",
  "ink-3": "#6a6a72",
  line: "#ececef", // hairlines
  "line-strong": "#dfdfe3", // edges of secondary buttons
  rating: "#b47b00", // filled stars, 3:1 on light surfaces
  "control-line": "#8a8a92", // edges that need 3:1: text fields, checkboxes, switches
  // The edge of a secondary button under the pointer.
  "field-line": "#c6c6cd",
  accent: "#7a3fb8", // the one purple: links, checked, selected, focus
  "accent-ink": "#ffffff", // text on accent
  "accent-soft": "#f3ecfa", // behind accent text
  fill: "#121214", // primary buttons, tooltips
  "fill-ink": "#ffffff",
  "fill-hover": "#2c2c31",
  hover: "rgb(18 18 20 / 0.04)",
  selected: "rgb(18 18 20 / 0.065)",
  danger: "#b3261e",
  "danger-ink": "#ffffff",
  "danger-soft": "#fdecea",
  success: "#177545",
  "success-soft": "#eaf6ef",
  warning: "#9a5b00",
  "warning-soft": "#fdf3dc",
  // Text on a filled tone: bold lozenges, banners, the count on a badge.
  "success-ink": "#ffffff",
  "warning-ink": "#ffffff",
  info: "#2f62a3", // neutral news: tips, updates, things in progress
  "info-ink": "#ffffff",
  "info-soft": "#eaf1fb",
  // Elevation. Sunken is a well for grouped content, raised is for cards that move, overlay is for
  // anything that floats above the page: menus, dialogs, drawers. Each has hover and pressed states.
  "surface-sunken": "#f7f7f8",
  "surface-raised": "#ffffff",
  "surface-overlay": "#ffffff",
  "surface-hover": "#f7f7f8",
  "surface-pressed": "#ececef",
  "raised-hover": "#fafafb",
  "raised-pressed": "#f4f4f6",
  "overlay-hover": "#f4f4f6",
  "overlay-pressed": "#ececef",
  // Shows that more content scrolls past an edge, like a wide table.
  "shadow-overflow": "0 0 10px 2px rgb(18 18 20 / 0.08)",
  "side-bg": "#fafafb", // the sidebar
  "seg-on": "#ffffff", // the selected segment of a segmented control
  glass: "rgb(255 255 255 / 0.82)", // the top bar
  scrim: "rgb(18 18 20 / 0.4)", // behind dialogs and drawers
  "chart-1": "#7a3fb8",
  "chart-2": "#2f8f6f",
  "chart-3": "#b47b00",
  "chart-4": "#2f62a3",
  "chart-5": "#d9609e",
  "chart-rest": "#d4d4d9", // the lines and bars that are there to compare with
  // The user's own messages in a chat.
  "bubble": "#f1f1f3",
  "bubble-ink": "#121214",
  // Crisp edges for cards and buttons: a light drop and, on buttons, a soft shade along the bottom.
  "shadow-xs": "0 0 0 1px rgb(18 18 20 / 0.075), 0 1px 2px rgb(18 18 20 / 0.03)",
  "shadow-button": "0 1px 1px rgb(18 18 20 / 0.03)",
  "shadow-button-fill": "0 0 0 0 transparent",
  // Elevation: a 1px ring for the edge, then a tight contact shadow and a soft ambient one.
  e1: "0 0 0 1px rgb(18 18 20 / 0.08), 0 2px 6px -2px rgb(18 18 20 / 0.07)",
  e2: "0 0 0 1px rgb(18 18 20 / 0.075), 0 12px 32px -18px rgb(18 18 20 / 0.18)",
  e3: "0 0 0 1px rgb(18 18 20 / 0.08), 0 4px 12px -4px rgb(18 18 20 / 0.08), 0 24px 48px -20px rgb(18 18 20 / 0.22)",
  e4: "0 0 0 1px rgb(18 18 20 / 0.08), 0 12px 24px -10px rgb(18 18 20 / 0.12), 0 40px 80px -30px rgb(18 18 20 / 0.34)",
};

export const dark = {
  ...derived,
  ...roles("dark"),
  bg: "#0c0c0e",
  surface: "#151518",
  "surface-2": "#212125",
  ink: "#f4f4f6",
  "ink-2": "#b4b4bc",
  "ink-3": "#94949d",
  line: "#26262b",
  "line-strong": "#36363c",
  rating: "#f2bd4b",
  "control-line": "#75757e",
  "field-line": "#45454d",
  accent: "#b6a2fa",
  "accent-ink": "#15101f",
  "accent-soft": "#292336",
  fill: "#f4f4f6",
  "fill-ink": "#121214",
  "fill-hover": "#ffffff",
  hover: "rgb(255 255 255 / 0.055)",
  selected: "rgb(255 255 255 / 0.09)",
  danger: "#ffb4ab",
  "danger-ink": "#141414",
  "danger-soft": "#3a1f1d",
  success: "#7fd8a6",
  "success-soft": "#1d2b23",
  warning: "#f2c26b",
  "warning-soft": "#332a14",
  "success-ink": "#141414",
  "warning-ink": "#141414",
  info: "#9fc1f5",
  "info-ink": "#141414",
  "info-soft": "#1b2738",
  // In the dark, higher surfaces are lighter, because shadows barely show.
  "surface-sunken": "#08080a",
  "surface-raised": "#1b1b1f",
  "surface-overlay": "#1f1f23",
  "surface-hover": "#1b1b1f",
  "surface-pressed": "#26262b",
  "raised-hover": "#212125",
  "raised-pressed": "#28282d",
  "overlay-hover": "#2a2a2f",
  "overlay-pressed": "#333339",
  "shadow-overflow": "0 0 12px 2px rgb(0 0 0 / 0.6)",
  "side-bg": "#111113",
  "seg-on": "#38383f",
  glass: "rgb(12 12 14 / 0.82)",
  scrim: "rgb(0 0 0 / 0.62)",
  "chart-1": "#b6a2fa",
  "chart-2": "#76c9a7",
  "chart-3": "#f2bd4b",
  "chart-4": "#9fc1f5",
  "chart-5": "#f3a6cc",
  "chart-rest": "#4a4a52",
  "bubble": "#26262b",
  "bubble-ink": "#f4f4f6",
  // A shadow barely shows on a dark page, so each step also gets a faint light ring and top edge.
  "shadow-xs": "0 0 0 1px rgb(255 255 255 / 0.085)",
  "shadow-button": "0 0 0 0 transparent",
  "shadow-button-fill": "0 0 0 0 transparent",
  e1: "0 0 0 1px rgb(255 255 255 / 0.06), inset 0 1px 0 rgb(255 255 255 / 0.03), 0 2px 6px rgb(0 0 0 / 0.35)",
  e2: "0 0 0 1px rgb(255 255 255 / 0.07), inset 0 1px 0 rgb(255 255 255 / 0.05), 0 2px 4px rgb(0 0 0 / 0.4), 0 10px 28px -10px rgb(0 0 0 / 0.6)",
  e3: "0 0 0 1px rgb(255 255 255 / 0.08), inset 0 1px 0 rgb(255 255 255 / 0.06), 0 6px 14px -4px rgb(0 0 0 / 0.5), 0 28px 56px -18px rgb(0 0 0 / 0.75)",
  e4: "0 0 0 1px rgb(255 255 255 / 0.09), inset 0 1px 0 rgb(255 255 255 / 0.07), 0 16px 32px -8px rgb(0 0 0 / 0.6), 0 48px 96px -24px rgb(0 0 0 / 0.85)",
};

/** A damped spring as a CSS linear() curve. `bounce` runs from 0 (none) to 1 (never stops). */
function spring(bounce, points = 26) {
  const z = 1 - bounce;
  const w = 2.5 * Math.PI;
  const at = (t) => {
    if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
    const d = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t));
  };
  return `linear(${Array.from({ length: points + 1 }, (_, i) => (i === points ? 1 : Math.round(at(i / points) * 1000) / 1000)).join(", ")})`;
}

// The same in both themes.
const sans = "var(--nv-font-sans)";
const display = "var(--nv-font-display)";
const mono = "var(--nv-font-mono)";

export const shared = {
  // Agent avatar paper colours and the ink of their faces. The same in light and dark: the
  // avatar is an object in the scene, like a photo, not part of the page's chrome.
  "agent-indigo": "#7c6cf0",
  "agent-rose": "#ee7aa8",
  "agent-sky": "#4fa8e8",
  "agent-jade": "#3cb38a",
  "agent-amber": "#f0a73a",
  "agent-slate": "#8a94a6",
  "agent-face": "#1d1a2b",
  "agent-shine": "#ffffff",
  "font-sans": '"Geist", "Anek", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  // Headings use the same face. Set this to give them a face of their own.
  "font-display": "var(--nv-font-sans)",
  "font-mono": '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  "font-note": '"Newsreader", Georgia, "Times New Roman", serif',

  // Type. Body text is 15px, with room around it. Sizes are in rem, so they follow the
  // reader's browser text size.
  "text-xs": "0.75rem", // 12px, the smallest: chart ticks and counters
  "text-sm": "0.8125rem", // 13px, secondary details and fine print
  "text-md": "0.9375rem", // 15px, body text and most components
  "text-lg": "1.0625rem", // 17px, long reading and chat
  "text-xl": "1.375rem", // 22px
  "text-2xl": "1.75rem", // 28px
  "text-3xl": "2.125rem", // 34px
  "text-4xl": "2.75rem", // 44px
  "weight-regular": "400",
  "weight-medium": "500",
  "weight-semibold": "550",
  "weight-bold": "600",
  // Composite styles: use them as `font: var(--nv-font-body)`.
  "font-body-sm": `400 0.8125rem/1.125rem ${sans}`,
  "font-body": `400 0.9375rem/1.375rem ${sans}`,
  "font-body-lg": `400 1.0625rem/1.65rem ${sans}`,
  // Headings are the same typeface, larger and a little heavier. Size does the work, not weight.
  "font-heading-2xl": `550 2.75rem/2.875rem ${display}`,
  "font-heading-xl": `550 2.125rem/2.375rem ${display}`,
  "font-heading-lg": `550 1.75rem/2rem ${display}`,
  "font-heading-md": `550 1.375rem/1.75rem ${display}`,
  "font-heading-sm": `550 1.0625rem/1.5rem ${display}`,
  "font-heading-xs": `550 0.9375rem/1.375rem ${sans}`,
  "font-heading-2xs": `550 0.8125rem/1.125rem ${sans}`,
  // Big numbers in dashboards. Use with font-variant-numeric: tabular-nums. One xl on a screen.
  "font-metric-xl": `550 3.625rem/3.75rem ${display}`,
  "font-metric-lg": `550 1.75rem/2.125rem ${display}`,
  "font-metric-md": `550 1.375rem/1.75rem ${display}`,
  "font-metric-sm": `550 1.0625rem/1.5rem ${display}`,
  "font-code": `400 0.8125rem/1.375rem ${mono}`,

  // Spacing on a 4px grid with 8px as the main step. Small steps (2–8px) sit inside components,
  // medium steps (12–24px) between parts of a component, large steps (32–80px) lay out the page.
  "space-0": "0",
  "space-3xs": "0.125rem", // 2px
  "space-2xs": "0.25rem", // 4px
  "space-xs": "0.375rem", // 6px
  "space-s": "0.5rem", // 8px
  "space-m": "0.75rem", // 12px
  "space-l": "1rem", // 16px
  "space-xl": "1.25rem", // 20px
  "space-2xl": "1.5rem", // 24px
  "space-3xl": "2rem", // 32px
  "space-4xl": "2.5rem", // 40px
  "space-5xl": "3rem", // 48px
  "space-6xl": "4rem", // 64px
  "space-7xl": "5rem", // 80px
  // Negative steps pull content past its container's padding. Prefer the Bleed component.
  "space-neg-3xs": "-0.125rem",
  "space-neg-2xs": "-0.25rem",
  "space-neg-xs": "-0.375rem",
  "space-neg-s": "-0.5rem",
  "space-neg-m": "-0.75rem",
  "space-neg-l": "-1rem",
  "space-neg-xl": "-1.25rem",
  "space-neg-2xl": "-1.5rem",
  "space-neg-3xl": "-2rem",

  // Radius grows with the size of the thing: 10px on every control, 18px on what holds them, so a
  // control sits inside a card with both curves running side by side.
  "radius-xs": "5px", // checkboxes, keyboard keys, small badges
  "radius-sm": "7px", // lozenges, tags, menu items, tooltips, segments
  "radius-md": "10px", // buttons, fields and every other control
  "radius-menu": "14px", // menus, popups, pickers: small panels full of small rows
  "radius-lg": "18px", // cards, panels
  "radius-xl": "22px", // dialogs, drawers, page sections
  "radius-2xl": "28px", // large media
  "radius-pill": "999px", // badges, avatars, chips, switches
  "radius-tile": "25%", // tiles and object icons: scales with their size

  // The highlighted card: one near-black panel for the thing that matters most.
  // One on a screen at most. The same in both themes.
  "feature-from": "#19191c",
  "feature-to": "#19191c",
  "feature-ink": "#ffffff",
  "feature-ink-2": "#c4c4cc",
  "feature-accent": "#cbb8ff",
  "feature-line": "rgb(255 255 255 / 0.14)",

  // The six inks of the Neev block print (BlockPrint). Change them and the print takes your colours.
  "print-1": "#221a3d", // indigo
  "print-2": "#7a3fb8", // purple
  "print-3": "#e27aae", // pink
  "print-4": "#cfc4f7", // lilac
  "print-5": "#f0a73a", // marigold
  "print-6": "#f7f4ff", // cloth

  // The edge of a card. Its shadow draws the edge, so this is clear until someone asks for more contrast.
  "card-line": "transparent",

  // Borders.
  "border-thin": "1px",
  "border-thick": "2px", // selected cards, focus rings, the current tab

  // One height scale for every control: 24, 30, 36, 44 and 52px. Each step has its own padding,
  // gap, icon and text size, so a small button, a small field and a small select line up.
  // On touch screens every step is at least 44px (see the coarse pointer rule).
  "control-h-xs": "1.5rem",
  "control-h-sm": "1.875rem",
  "control-h": "2.25rem",
  "control-h-lg": "2.75rem",
  "control-h-xl": "3.25rem",
  "control-px-xs": "0.5rem",
  "control-px-sm": "0.75rem",
  "control-px": "0.9375rem",
  "control-px-lg": "1.25rem",
  "control-px-xl": "1.5rem",
  "control-gap-xs": "0.25rem",
  "control-gap-sm": "0.25rem",
  "control-gap": "0.5rem",
  "control-gap-lg": "0.5rem",
  "control-gap-xl": "0.5rem",
  "control-icon-xs": "0.75rem",
  "control-icon-sm": "0.875rem",
  "control-icon": "1rem",
  "control-icon-lg": "1rem",
  "control-icon-xl": "1.25rem",
  "control-text-xs": "0.75rem",
  "control-text-sm": "0.8125rem",
  "control-text": "0.90625rem",
  "control-text-lg": "0.9375rem",
  "control-text-xl": "1.0625rem",

  // Layers, from the page up. Things higher in the list cover things lower down.
  "z-sticky": "100",
  "z-nav": "200",
  "z-popup": "400",
  "z-drawer": "500",
  "z-dialog": "600",
  "z-flag": "700",
  "z-spotlight": "800",
  "z-tooltip": "900",

  // Motion. Hover and press feel instant; things that enter take longer; things that leave are
  // quicker than they arrived. Nothing eases in, so nothing waits to move.
  "dur-instant": "50ms", // hover backgrounds
  "dur-fast": "150ms", // presses, small menus, tooltips
  dur: "250ms", // popups, dialogs, tabs
  "dur-slow": "400ms", // drawers, large panels, page changes
  "dur-exit": "120ms", // anything leaving
  ease: "cubic-bezier(0.16, 1, 0.3, 1)", // standard: fast start, long soft stop
  "ease-arrive": "cubic-bezier(0.23, 1, 0.32, 1)", // entering: pops, popups, flags
  "ease-travel": "cubic-bezier(0.77, 0, 0.175, 1)", // moving from place to place
  "ease-exit": "cubic-bezier(0.5, 0, 0.75, 0)", // leaving: speeds up as it goes
  // Springs, for the way back after a press and for things that slide. Pair them with dur-spring.
  spring: spring(0.48), // controls: a clear, short bounce
  "spring-strong": spring(0.64), // small icons, which can take more
  "spring-soft": spring(0.24), // dialogs, messages, numbers: settles with almost no bounce
  "dur-press": "70ms", // sinking under a finger
  "dur-spring": "480ms", // springing back
  // Semantic motion, as transition timings: `transition: opacity var(--nv-motion-enter)`.
  "motion-hover": "50ms cubic-bezier(0.16, 1, 0.3, 1)",
  "motion-press": "70ms ease-out",
  "motion-enter": "250ms cubic-bezier(0.23, 1, 0.32, 1)",
  "motion-exit": "120ms cubic-bezier(0.5, 0, 0.75, 0)",
  "motion-move": "400ms cubic-bezier(0.77, 0, 0.175, 1)",


  // Breakpoints, for JavaScript and documentation. CSS media queries cannot read variables, so
  // Neev's own CSS writes the same numbers.
  "bp-sm": "640px",
  "bp-md": "900px",
  "bp-lg": "1200px",
  "bp-xl": "1440px",
};
