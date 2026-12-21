// Neev's design tokens. scripts/build.mjs turns this file into dist/tokens.css; the tests check the
// contrast of every pair that is used for text, controls or charts. Names follow the portfolio's
// design system (https://www.amanux.online/design-system/), with an --nv- prefix.
import { palette as p } from "./palette.mjs";

// Brand roles. Primary is Neev's purple, secondary its indigo, tertiary the pink at the end of the
// AI gradient. Each role has a strong colour, text on it, a soft container, text in the container,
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

export const light = {
  ...roles("light"),
  bg: "#fafafa", // the page
  surface: "#ffffff", // cards, panels, menus
  "surface-2": "#f3f3f3", // tracks, quiet fills
  // Three levels of text: primary for content, secondary for descriptions and labels, tertiary for
  // hints, timestamps and icons. All three pass 4.5:1 on every surface.
  ink: "#2e2e2e",
  "ink-2": "#525251",
  "ink-3": "#6a6a69",
  line: "#e6e6e6", // hairlines
  "line-strong": "#d6d6d5", // edges of cards and secondary buttons
  rating: "#b47b00", // filled stars, 3:1 on light surfaces
  "control-line": "#8a8a8a", // borders of fields and secondary buttons (3:1)
  accent: "#7a3fb8", // the one purple: links, checked, selected, focus
  "accent-ink": "#ffffff", // text on accent
  "accent-soft": "#f5f3fc", // behind accent text
  fill: "#2e2e2e", // primary buttons, tooltips
  "fill-ink": "#ffffff",
  "fill-hover": "#000000",
  hover: "rgb(0 0 0 / 0.05)",
  selected: "rgb(0 0 0 / 0.08)",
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
  "surface-sunken": "#f2f2f2",
  "surface-raised": "#ffffff",
  "surface-overlay": "#ffffff",
  "surface-hover": "#f2f2f2",
  "surface-pressed": "#e9e9e9",
  "raised-hover": "#f8f8f8",
  "raised-pressed": "#f0f0f0",
  "overlay-hover": "#f3f3f3",
  "overlay-pressed": "#eaeaea",
  // Shows that more content scrolls past an edge, like a wide table.
  "shadow-overflow": "0 0 10px 2px rgb(0 0 0 / 0.12)",
  "side-bg": "#f3f3f3", // the sidebar
  "seg-on": "#ffffff", // the selected segment of a segmented control
  glass: "rgb(250 250 250 / 0.84)", // the top bar
  scrim: "rgb(8 9 16 / 0.5)", // behind dialogs and drawers
  "chart-1": "#7a3fb8",
  "chart-2": "#d9609e",
  "chart-3": "#4752b6",
  "chart-4": "#2f8f6f",
  "chart-5": "#a8700c",
  // AI: the spark gradient marks content an AI made. Used on marks and edges, never on text.
  "ai-from": "#7a3fb8",
  "ai-to": "#d9609e",
  // The four AI rules panels. Each carries white text (at least 4.5:1, see tests/tokens.test.ts).
  "ai-panel-source": "#7a3fb8",
  "ai-panel-confidence": "#6440ad",
  "ai-panel-approve": "#4752b6",
  "ai-panel-prompts": "#2f62a3",
  "ai-panel-ink": "#ffffff",
  // The user's own messages in a chat.
  "bubble": "#2e2e2e",
  "bubble-ink": "#ffffff",
  // Crisp edges for cards and buttons: a light drop and, on buttons, a soft shade along the bottom.
  "shadow-xs": "0 1px 2px rgb(16 16 16 / 0.05)",
  "shadow-button": "0 1px 2px rgb(16 16 16 / 0.05), inset 0 -2px 0 rgb(16 16 16 / 0.04)",
  "shadow-button-fill": "0 1px 2px rgb(16 16 16 / 0.1), inset 0 1px 0 rgb(255 255 255 / 0.14), inset 0 -2px 0 rgb(0 0 0 / 0.18)",
  // Elevation: a 1px ring for the edge, then a tight contact shadow and a soft ambient one.
  e1: "0 0 0 1px rgb(0 0 0 / 0.05), 0 1px 2px rgb(0 0 0 / 0.04), 0 2px 8px -2px rgb(0 0 0 / 0.05)",
  e2: "0 0 0 1px rgb(0 0 0 / 0.05), 0 1px 2px rgb(0 0 0 / 0.06), 0 8px 24px -10px rgb(0 0 0 / 0.14)",
  e3: "0 0 0 1px rgb(0 0 0 / 0.05), 0 4px 10px -4px rgb(0 0 0 / 0.08), 0 24px 48px -18px rgb(0 0 0 / 0.22)",
  e4: "0 0 0 1px rgb(0 0 0 / 0.06), 0 12px 24px -8px rgb(0 0 0 / 0.14), 0 40px 80px -24px rgb(0 0 0 / 0.3)",
};

export const dark = {
  ...roles("dark"),
  bg: "#141414",
  surface: "#1e1e1e",
  "surface-2": "#2a2a2a",
  ink: "#fafafa",
  "ink-2": "#c4c4c3",
  "ink-3": "#a3a3a3",
  line: "#2e2e2e",
  "line-strong": "#3a3a3a",
  rating: "#f2bd4b",
  "control-line": "#7a7a7a",
  accent: "#b6a2fa",
  "accent-ink": "#141414",
  "accent-soft": "#2a2236",
  fill: "#fafafa",
  "fill-ink": "#141414",
  "fill-hover": "#ffffff",
  hover: "rgb(255 255 255 / 0.06)",
  selected: "rgb(255 255 255 / 0.1)",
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
  "surface-sunken": "#0e0e0e",
  "surface-raised": "#1e1e1e",
  "surface-overlay": "#262626",
  "surface-hover": "#1b1b1b",
  "surface-pressed": "#222222",
  "raised-hover": "#242424",
  "raised-pressed": "#2a2a2a",
  "overlay-hover": "#2e2e2e",
  "overlay-pressed": "#353535",
  "shadow-overflow": "0 0 12px 2px rgb(0 0 0 / 0.6)",
  "side-bg": "#1a1a1a",
  "seg-on": "#333333",
  glass: "rgb(20 20 20 / 0.82)",
  scrim: "rgb(0 0 0 / 0.6)",
  "chart-1": "#b6a2fa",
  "chart-2": "#f3a6cc",
  "chart-3": "#9fb6f6",
  "chart-4": "#76c9a7",
  "chart-5": "#e7b25a",
  "ai-from": "#b6a2fa",
  "ai-to": "#f3a6cc",
  "ai-panel-source": "#5a2a8a",
  "ai-panel-confidence": "#4b3088",
  "ai-panel-approve": "#323c8f",
  "ai-panel-prompts": "#22497c",
  "ai-panel-ink": "#ffffff",
  "bubble": "#2f2f2f",
  "bubble-ink": "#fafafa",
  // A shadow barely shows on a dark page, so each step also gets a faint light ring and top edge.
  "shadow-xs": "0 1px 2px rgb(0 0 0 / 0.4)",
  "shadow-button": "0 1px 2px rgb(0 0 0 / 0.4), inset 0 1px 0 rgb(255 255 255 / 0.05)",
  "shadow-button-fill": "0 1px 2px rgb(0 0 0 / 0.4), inset 0 1px 0 rgb(255 255 255 / 0.35), inset 0 -2px 0 rgb(0 0 0 / 0.12)",
  e1: "0 0 0 1px rgb(255 255 255 / 0.06), inset 0 1px 0 rgb(255 255 255 / 0.03), 0 2px 6px rgb(0 0 0 / 0.35)",
  e2: "0 0 0 1px rgb(255 255 255 / 0.07), inset 0 1px 0 rgb(255 255 255 / 0.05), 0 2px 4px rgb(0 0 0 / 0.4), 0 10px 28px -10px rgb(0 0 0 / 0.6)",
  e3: "0 0 0 1px rgb(255 255 255 / 0.08), inset 0 1px 0 rgb(255 255 255 / 0.06), 0 6px 14px -4px rgb(0 0 0 / 0.5), 0 28px 56px -18px rgb(0 0 0 / 0.75)",
  e4: "0 0 0 1px rgb(255 255 255 / 0.09), inset 0 1px 0 rgb(255 255 255 / 0.07), 0 16px 32px -8px rgb(0 0 0 / 0.6), 0 48px 96px -24px rgb(0 0 0 / 0.85)",
};

// The same in both themes.
const sans = "var(--nv-font-sans)";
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
  "font-sans": '"Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  "font-mono": '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  "font-note": '"Newsreader", Georgia, "Times New Roman", serif',

  // Type. A dense scale for working apps: body text is 14px. Sizes are in rem, so they follow the
  // reader's browser text size.
  "text-xs": "0.6875rem", // 11px, the smallest: chart ticks and counters
  "text-sm": "0.75rem", // 12px, secondary details and fine print
  "text-md": "0.875rem", // 14px, body text and most components
  "text-lg": "1rem", // 16px, long reading and chat
  "text-xl": "1.25rem", // 20px
  "text-2xl": "1.5rem", // 24px
  "text-3xl": "1.75rem", // 28px
  "text-4xl": "2rem", // 32px
  "weight-regular": "400",
  "weight-medium": "500",
  "weight-semibold": "600",
  "weight-bold": "700",
  // Composite styles: use them as `font: var(--nv-font-body)`.
  "font-body-sm": `400 0.75rem/1rem ${sans}`,
  "font-body": `400 0.875rem/1.25rem ${sans}`,
  "font-body-lg": `400 1rem/1.5rem ${sans}`,
  // Headings: the larger four use Geist Mono, Neev's display voice; the smaller three stay in Geist.
  "font-heading-2xl": `700 2rem/2.25rem ${mono}`,
  "font-heading-xl": `700 1.75rem/2rem ${mono}`,
  "font-heading-lg": `700 1.5rem/1.75rem ${mono}`,
  "font-heading-md": `700 1.25rem/1.5rem ${mono}`,
  "font-heading-sm": `600 1rem/1.25rem ${sans}`,
  "font-heading-xs": `600 0.875rem/1.25rem ${sans}`,
  "font-heading-2xs": `600 0.75rem/1rem ${sans}`,
  // Big numbers in dashboards. Use with font-variant-numeric: tabular-nums.
  "font-metric-lg": `700 1.75rem/2rem ${mono}`,
  "font-metric-md": `700 1.5rem/1.75rem ${mono}`,
  "font-metric-sm": `700 1rem/1.25rem ${mono}`,
  "font-code": `400 0.75rem/1.25rem ${mono}`,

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

  // Radius grows with the size of the thing. Corners are tight, so a screen full of controls reads
  // as a tool, not a toy: 6px on every control, 12px on what holds them.
  "radius-xs": "3px", // checkboxes, keyboard keys, small badges
  "radius-sm": "4px", // lozenges, tags, menu items, tooltips, segments
  "radius-md": "6px", // buttons, fields and every other control
  "radius-lg": "12px", // cards, menus, popups
  "radius-xl": "16px", // dialogs, drawers, page sections
  "radius-2xl": "24px", // large media
  "radius-pill": "999px", // badges, avatars, chips, switches
  "radius-tile": "25%", // tiles and object icons: scales with their size

  // Borders.
  "border-thin": "1px",
  "border-thick": "2px", // selected cards, focus rings, the current tab
  "focus-ring": "0 0 0 2px var(--nv-bg), 0 0 0 4px var(--nv-accent)",

  // One height scale for every control: 24, 28, 32, 40 and 48px. Each step has its own padding,
  // gap, icon and text size, so a small button, a small field and a small select line up.
  // On touch screens every step is at least 44px (see the coarse pointer rule).
  "control-h-xs": "1.5rem",
  "control-h-sm": "1.75rem",
  "control-h": "2rem",
  "control-h-lg": "2.5rem",
  "control-h-xl": "3rem",
  "control-px-xs": "0.5rem",
  "control-px-sm": "0.625rem",
  "control-px": "0.75rem",
  "control-px-lg": "1rem",
  "control-px-xl": "1.25rem",
  "control-gap-xs": "0.25rem",
  "control-gap-sm": "0.25rem",
  "control-gap": "0.375rem",
  "control-gap-lg": "0.5rem",
  "control-gap-xl": "0.5rem",
  "control-icon-xs": "0.75rem",
  "control-icon-sm": "0.875rem",
  "control-icon": "1rem",
  "control-icon-lg": "1rem",
  "control-icon-xl": "1.25rem",
  "control-text-xs": "0.75rem",
  "control-text-sm": "0.75rem",
  "control-text": "0.875rem",
  "control-text-lg": "0.875rem",
  "control-text-xl": "1rem",

  // Elevation shadows by role. They always pair with the surface of the same name.
  "shadow-raised": "var(--nv-e1)",
  "shadow-overlay": "var(--nv-e3)",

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
  // Semantic motion, as transition timings: `transition: opacity var(--nv-motion-enter)`.
  "motion-hover": "50ms cubic-bezier(0.16, 1, 0.3, 1)",
  "motion-press": "150ms cubic-bezier(0.16, 1, 0.3, 1)",
  "motion-enter": "250ms cubic-bezier(0.23, 1, 0.32, 1)",
  "motion-exit": "120ms cubic-bezier(0.5, 0, 0.75, 0)",
  "motion-move": "400ms cubic-bezier(0.77, 0, 0.175, 1)",

  // AI. The gradient means AI and only AI. The glow sits under AI surfaces while they work.
  "ai-gradient": "linear-gradient(135deg, var(--nv-ai-from), var(--nv-ai-to))",
  "ai-glow": "0 0 0 1px color-mix(in srgb, var(--nv-ai-from) 35%, transparent), 0 4px 24px -4px color-mix(in srgb, var(--nv-ai-to) 45%, transparent)",
  // One slow turn of the generating border: slow enough to read as calm work, not an alarm.
  "dur-ai": "2400ms",

  // Breakpoints, for JavaScript and documentation. CSS media queries cannot read variables, so
  // Neev's own CSS writes the same numbers.
  "bp-sm": "640px",
  "bp-md": "900px",
  "bp-lg": "1200px",
  "bp-xl": "1440px",
};
