// Neev's design tokens. scripts/build.mjs turns this file into dist/tokens.css; the tests check the
// contrast of every pair that is used for text, controls or charts. Names follow the portfolio's
// design system (https://www.amanux.online/design-system/), with an --nv- prefix.

export const light = {
  bg: "#fafafa", // the page
  surface: "#ffffff", // cards, panels, menus
  "surface-2": "#f3f3f3", // tracks, quiet fills
  ink: "#2e2e2e", // text and icons
  "ink-2": "#6a6a69", // secondary text
  line: "#e6e6e6", // hairlines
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
  success: "#1a7f4b",
  "success-soft": "#eaf6ef",
  warning: "#9a5b00",
  "warning-soft": "#fdf3dc",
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
  // Elevation: a 1px ring for the edge, then a tight contact shadow and a soft ambient one.
  e1: "0 0 0 1px rgb(0 0 0 / 0.05), 0 1px 2px rgb(0 0 0 / 0.04), 0 2px 8px -2px rgb(0 0 0 / 0.05)",
  e2: "0 0 0 1px rgb(0 0 0 / 0.05), 0 1px 2px rgb(0 0 0 / 0.06), 0 8px 24px -10px rgb(0 0 0 / 0.14)",
  e3: "0 0 0 1px rgb(0 0 0 / 0.05), 0 4px 10px -4px rgb(0 0 0 / 0.08), 0 24px 48px -18px rgb(0 0 0 / 0.22)",
  e4: "0 0 0 1px rgb(0 0 0 / 0.06), 0 12px 24px -8px rgb(0 0 0 / 0.14), 0 40px 80px -24px rgb(0 0 0 / 0.3)",
};

export const dark = {
  bg: "#141414",
  surface: "#1e1e1e",
  "surface-2": "#2a2a2a",
  ink: "#fafafa",
  "ink-2": "#a3a3a3",
  line: "#2e2e2e",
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
  e1: "0 0 0 1px rgb(255 255 255 / 0.06), inset 0 1px 0 rgb(255 255 255 / 0.03), 0 2px 6px rgb(0 0 0 / 0.35)",
  e2: "0 0 0 1px rgb(255 255 255 / 0.07), inset 0 1px 0 rgb(255 255 255 / 0.05), 0 2px 4px rgb(0 0 0 / 0.4), 0 10px 28px -10px rgb(0 0 0 / 0.6)",
  e3: "0 0 0 1px rgb(255 255 255 / 0.08), inset 0 1px 0 rgb(255 255 255 / 0.06), 0 6px 14px -4px rgb(0 0 0 / 0.5), 0 28px 56px -18px rgb(0 0 0 / 0.75)",
  e4: "0 0 0 1px rgb(255 255 255 / 0.09), inset 0 1px 0 rgb(255 255 255 / 0.07), 0 16px 32px -8px rgb(0 0 0 / 0.6), 0 48px 96px -24px rgb(0 0 0 / 0.85)",
};

// The same in both themes.
export const shared = {
  "font-sans": '"Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  "font-mono": '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  "font-note": '"Newsreader", Georgia, "Times New Roman", serif',
  // Radius grows with the size of the thing.
  "radius-xs": "6px", // checkboxes
  "radius-sm": "10px", // menu items, small tiles
  "radius-md": "14px", // fields
  "radius-lg": "22px", // cards
  "radius-xl": "28px", // dialogs, big modules
  "radius-pill": "999px", // buttons, chips, badges
  // One spacing scale on an 8px rhythm.
  "space-xs": "8px",
  "space-s": "12px",
  "space-m": "16px",
  "space-l": "24px",
  "space-xl": "32px",
  "space-2xl": "48px",
  // Controls are 40px with a mouse and 44px on touch screens (see the coarse pointer rule).
  "control-h": "2.5rem",
  "control-h-sm": "2.25rem",
  // Motion: fast start, long soft stop. Nothing eases in, so nothing waits to move.
  ease: "cubic-bezier(0.16, 1, 0.3, 1)",
  "ease-arrive": "cubic-bezier(0.23, 1, 0.32, 1)",
  "ease-travel": "cubic-bezier(0.77, 0, 0.175, 1)",
  "dur-fast": "150ms",
  dur: "250ms",
  "dur-slow": "400ms",
};
