/* Charts and data. Drawn for Neev on the same 24px grid and line as src/lib/icons.tsx. */
import type { IconGlyph } from "../lib/icons.tsx";

export const chartLine: IconGlyph = { name: "chart-line", svg: '<path d="M4 4v16h16M7.5 14.5l3.5-4 3 2.5 5-6"/>' };
export const chartArea: IconGlyph = { name: "chart-area", svg: '<path d="M4 4v16h16M7.5 17v-3.5l3.5-4 3 2.5L19 7v10z"/>' };
export const chartPie: IconGlyph = { name: "chart-pie", svg: '<path d="M11 4.5a8 8 0 1 0 8.5 8.5H11zM15 3.5A7.5 7.5 0 0 1 20.5 9H15z"/>' };
export const chartDonut: IconGlyph = { name: "chart-donut", svg: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.75"/><path d="M12 3.5v4.75M19.4 16.3l-4.15-2.4"/>' };
export const chartBarsHorizontal: IconGlyph = { name: "chart-bars-horizontal", svg: '<path d="M4 4v16M8 6.5h11M8 12h7M8 17.5h4"/>' };
export const chartScatter: IconGlyph = { name: "chart-scatter", svg: '<circle cx="8.5" cy="15.5" r="1.1"/><circle cx="11.5" cy="9.5" r="1.1"/><circle cx="15" cy="13" r="1.1"/><circle cx="18" cy="7" r="1.1"/><path d="M4 4v16h16"/>' };
export const chartRadar: IconGlyph = { name: "chart-radar", svg: '<path d="M12 3.5l8.5 6.3-3.2 10.2H6.7L3.5 9.8zM12 7.7l4.7 3.5-1.7 4.8h-4.2L7.7 11.2z"/>' };
export const chartCandles: IconGlyph = { name: "chart-candles", svg: '<rect x="5" y="7" width="4" height="7" rx="1"/><rect x="15" y="9" width="4" height="7" rx="1"/><path d="M7 4v3M7 14v4M17 6v3M17 16v4"/>' };
export const funnel: IconGlyph = { name: "funnel", svg: '<path d="M4 5h16l-6 7.5V18l-4 2.5v-8z"/>' };
export const gauge: IconGlyph = { name: "gauge", svg: '<circle cx="12" cy="14" r="1.5"/><path d="M4.5 18a8.5 8.5 0 1 1 15 0M13.1 12.9L16 9"/>' };
export const activity: IconGlyph = { name: "activity", svg: '<path d="M3.5 12H7l3-7.5 4.5 15L17 12h3.5"/>' };
export const presentation: IconGlyph = { name: "presentation", svg: '<path d="M3.5 4.5h17M5 4.5V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4.5M12 16v2M8.5 21l3.5-3 3.5 3M9 12v-2M12 12V8M15 12V9"/>' };
export const sigma: IconGlyph = { name: "sigma", svg: '<path d="M17.5 7.5v-3h-11L13 12l-6.5 7.5h11v-3"/>' };
