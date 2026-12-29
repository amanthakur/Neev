import type { ChatChunk, MockReply } from "@amanthakur/neev";

/* Scripted answers for the example. A real app streams the same chunks from its AI. */

const step = (id: string, title: string, status: "running" | "done", detail?: string) => ({ id, title, status, detail });

export const weather: MockReply = {
  script: [
    { type: "part", part: { id: "tool", kind: "tool", data: { name: "Get forecast", status: "running", icon: "cloud-sun", input: { place: "Jaipur", days: 5 } } } },
    { wait: 900 },
    { type: "part", part: { id: "tool", kind: "tool", data: { status: "done", durationMs: 840, output: { now: "24°C, clear", high: 27, low: 11 } } } },
    {
      type: "part",
      part: {
        id: "card",
        kind: "weather",
        data: {
          location: "Jaipur",
          updated: "Example forecast, not live data",
          now: { temp: 24, kind: "sun", feelsLike: 25 },
          high: 27,
          low: 11,
          details: [
            { label: "Wind", value: "9 km/h", icon: "wind" },
            { label: "Humidity", value: "38%", icon: "droplet" },
            { label: "Sunset", value: "5:42 pm", icon: "sun" },
          ],
          hourly: [
            { time: "Now", temp: 24, kind: "sun" },
            { time: "3 pm", temp: 26, kind: "sun" },
            { time: "4 pm", temp: 26, kind: "cloud-sun" },
            { time: "5 pm", temp: 24, kind: "cloud-sun" },
            { time: "6 pm", temp: 21, kind: "cloud" },
            { time: "7 pm", temp: 19, kind: "cloud" },
          ],
          daily: [
            { day: "Today", high: 27, low: 11, kind: "sun" },
            { day: "Sat", high: 26, low: 12, kind: "cloud-sun" },
            { day: "Sun", high: 23, low: 13, kind: "cloud-rain" },
            { day: "Mon", high: 25, low: 12, kind: "cloud-sun" },
            { day: "Tue", high: 27, low: 10, kind: "sun" },
          ],
        },
      },
    },
  ],
  text: "Good drying weather today: clear, **27°** at the warmest and very little wind. Sunday brings light rain, so print and dry the indigo batch by Saturday.",
};

const prices = (start: number, drift: number, n: number) => Array.from({ length: n }, (_, i) => Math.round((start + drift * i + Math.sin(i * 1.7) * start * 0.012) * 100) / 100);

export const stock: MockReply = {
  script: [
    { type: "part", part: { id: "tool", kind: "tool", data: { name: "Look up share price", status: "running", icon: "trending-up", input: { symbol: "NEEV" } } } },
    { wait: 700 },
    { type: "part", part: { id: "tool", kind: "tool", data: { status: "done", durationMs: 620 } } },
    {
      type: "part",
      part: {
        id: "card",
        kind: "stock",
        data: {
          symbol: "NEEV",
          name: "Neev Textiles (example company)",
          locale: "en-IN",
          series: { "1D": prices(412, 0.4, 24), "1M": prices(380, 1.3, 30), "1Y": prices(290, 0.34, 52) },
          defaultRange: "1M",
          stats: [
            { label: "Open", value: "₹418.20" },
            { label: "Day range", value: "₹411 to ₹423" },
            { label: "Volume", value: "1.2 lakh" },
            { label: "Market cap", value: "₹840 cr" },
          ],
          source: "Made-up prices for this example. Real data would say its source and delay here.",
        },
      },
    },
  ],
  text: "NEEV is up about **10%** over the month, mostly after the wholesale results on the 9th. The figures above are invented for this example.",
};

export const places: MockReply = {
  script: [
    { type: "part", part: { id: "tool", kind: "tool", data: { name: "Search places", status: "running", icon: "location", input: { query: "fabric dye suppliers", near: "Sanganer" } } } },
    { wait: 800 },
    { type: "part", part: { id: "tool", kind: "tool", data: { status: "done", durationMs: 760, output: { found: 4 } } } },
    {
      type: "part",
      part: {
        id: "card",
        kind: "places",
        data: {
          title: "Dye suppliers near Sanganer",
          source: "Example places with made-up details.",
          places: [
            { id: "1", name: "Indigo Vat House", category: "Natural dyes", rating: 4.6, reviews: 212, distance: "1.2 km", open: true, address: "Gate 3, Industrial Area", lat: 26.81, lng: 75.79 },
            { id: "2", name: "Kesari Colours", category: "Dyes and mordants", rating: 4.3, reviews: 88, distance: "2.4 km", open: true, lat: 26.83, lng: 75.81 },
            { id: "3", name: "Bagru Pigment Co.", category: "Block print pigments", rating: 4.1, reviews: 140, distance: "5.8 km", open: false, address: "Main Road", lat: 26.8, lng: 75.73 },
            { id: "4", name: "Rang Mahal Traders", category: "Wholesale dyes", rating: 3.9, reviews: 51, distance: "3.1 km", lat: 26.84, lng: 75.76 },
          ],
        },
      },
    },
  ],
  text: "**Indigo Vat House** is closest and open now, and it stocks natural indigo. Bagru Pigment Co. is cheaper for bulk pigment but closed today.",
};

export const report: MockReply = {
  script: [
    { type: "part", part: { id: "think", kind: "thinking", data: { steps: [step("1", "Working out what “how did December go” needs", "running")] } } },
    { wait: 700 },
    {
      type: "part",
      part: {
        id: "think",
        kind: "thinking",
        data: {
          steps: [
            step("1", "Working out what “how did December go” needs", "done", "Revenue, orders and refunds, compared with November."),
            step("2", "Choosing where to look", "running"),
          ],
        },
      },
    },
    { wait: 700 },
    {
      type: "part",
      part: {
        id: "think",
        kind: "thinking",
        data: {
          durationMs: 3200,
          steps: [
            step("1", "Working out what “how did December go” needs", "done", "Revenue, orders and refunds, compared with November."),
            step("2", "Choosing where to look", "done", "The orders table, then refunds, then the stock sheet."),
          ],
        },
      },
    },
    { type: "part", part: { id: "tasks", kind: "tasks", data: { tasks: [{ id: "a", label: "Total December orders", status: "doing" }, { id: "b", label: "Compare with November", status: "todo" }, { id: "c", label: "Check refunds", status: "todo" }] } } },
    { type: "part", part: { id: "t1", kind: "tool", data: { name: "Query orders", status: "running", icon: "table", input: { month: "2026-12", group: "channel" } } } },
    { wait: 900 },
    { type: "part", part: { id: "t1", kind: "tool", data: { status: "done", durationMs: 910, output: { orders: 1204, revenue: 633630 } } } },
    { type: "part", part: { id: "tasks", kind: "tasks", data: { tasks: [{ id: "a", label: "Total December orders", status: "done" }, { id: "b", label: "Compare with November", status: "doing" }, { id: "c", label: "Check refunds", status: "todo" }] } } },
    { wait: 600 },
    { type: "part", part: { id: "t2", kind: "tool", data: { name: "Query refunds", status: "running", icon: "undo", input: { month: "2026-12" } } } },
    { wait: 700 },
    { type: "part", part: { id: "t2", kind: "tool", data: { status: "done", durationMs: 640, output: { refunds: 22, rate: "1.8%" } } } },
    { type: "part", part: { id: "tasks", kind: "tasks", data: { tasks: [{ id: "a", label: "Total December orders", status: "done" }, { id: "b", label: "Compare with November", status: "done" }, { id: "c", label: "Check refunds", status: "done" }] } } },
  ] as (ChatChunk | { wait: number })[],
  text: "December brought in **₹6,33,630** from **1,204 orders**, up 12% on November.\n\n- Wholesale grew most, led by two hotel orders.\n- Refunds stayed low at **1.8%**, mostly wrong sizes on bedsheets.\n- Indigo dabu bedsheets sold out twice; reorder before the January fair.",
};

export const research: MockReply = {
  script: [
    { type: "part", part: { id: "s", kind: "search", data: { status: "searching", queries: [{ id: "1", text: "caring for hand block printed cotton", status: "running" }], results: [] } } },
    { wait: 900 },
    {
      type: "part",
      part: {
        id: "s",
        kind: "search",
        data: {
          queries: [
            { id: "1", text: "caring for hand block printed cotton", status: "done" },
            { id: "2", text: "natural indigo colour fastness washing", status: "running" },
          ],
          results: [{ id: "a", title: "How to wash block printed fabric", url: "https://www.example.org/block-print-care", snippet: "Wash the first time on its own in cold water with a mild soap." }],
        },
      },
    },
    { wait: 900 },
    {
      type: "part",
      part: {
        id: "s",
        kind: "search",
        data: {
          status: "done",
          queries: [
            { id: "1", text: "caring for hand block printed cotton", status: "done" },
            { id: "2", text: "natural indigo colour fastness washing", status: "done" },
          ],
          results: [
            { id: "a", title: "How to wash block printed fabric", url: "https://www.example.org/block-print-care", snippet: "Wash the first time on its own in cold water with a mild soap." },
            { id: "b", title: "Why indigo bleeds, and when it stops", url: "https://textiles.example.net/indigo", snippet: "Some loose dye washes out in the first few washes; this is normal." },
            { id: "c", title: "Drying printed cotton in the shade", url: "https://craft.example.com/drying", snippet: "Strong sun fades natural dyes. Dry inside out in the shade." },
          ],
        },
      },
    },
  ],
  sources: [
    { id: "1", title: "How to wash block printed fabric", url: "https://www.example.org/block-print-care", meta: "example.org" },
    { id: "2", title: "Why indigo bleeds, and when it stops", url: "https://textiles.example.net/indigo", meta: "textiles.example.net" },
  ],
  text: "Here’s a care card you can print for customers:\n\n1. Wash the first time on its own, in cold water [1].\n2. Use a mild soap, never bleach.\n3. A little indigo washes out at first; that’s normal and stops after a few washes [2].\n4. Dry inside out, in the shade.",
};

export const fallback: MockReply = {
  text: "This example answers a few things: try **weather in Jaipur**, **NEEV share price**, **dye suppliers near Sanganer**, **how did December go** or **write a washing care card**. Type “/” for commands.",
};

const draft: MockReply = {
  status: ["Reading the last order to Bagru"],
  text: "Here is the order. Nothing is sent until you send it.\n\n> Namaste Ramesh ji, your indigo sold out twice this month. Please send **40 indigo dabu bedsheets** at ₹2,300 each, to reach Jaipur by 12 January. The total is ₹92,000.",
  followUps: ["Put it in Hindi", "What if sales slow down?"],
};
const hindi: MockReply = {
  text: "> नमस्ते रमेश जी, इस महीने आपका इंडिगो दो बार बिक गया। कृपया **40 इंडिगो दाबू चादरें** ₹2,300 प्रति चादर के भाव से भेजें, जो 12 जनवरी तक जयपुर पहुँच जाएँ। कुल ₹92,000।",
};
const slower: MockReply = {
  status: ["Working out slower months"],
  text: "If January sells like last January, 40 bedsheets last **nine weeks** instead of six [1]. They don’t spoil, so the risk is ₹31,000 of stock sitting on the shelf for three weeks longer. Ordering 28 would cover six weeks at that rate.",
  sources: [{ id: "s1", title: "January 2026 orders", meta: "38 bedsheets sold" }],
  followUps: ["Draft the order to Bagru"],
};

export const pick = (q: string): MockReply => {
  const t = q.toLowerCase();
  if (/hindi/.test(t)) return hindi;
  if (/draft the order/.test(t)) return draft;
  if (/slow/.test(t)) return slower;
  if (/weather|rain|forecast/.test(t)) return weather;
  if (/share|stock price|neev\b|price of/.test(t)) return stock;
  if (/supplier|near|places|shop/.test(t)) return places;
  if (/december|report|sales|month/.test(t)) return report;
  if (/care|wash|research|search/.test(t)) return research;
  return fallback;
};
