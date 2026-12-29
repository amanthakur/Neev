// Made-up companies and prices. Every figure is demo data; none of it describes a real share.
import type { ChatMessage, MessagePart } from "@amanthakur/neev";

function walk(seed: number, start: number, n: number, drift: number, vol = 0.012) {
  let x = seed;
  const rand = () => ((x = (x * 9301 + 49297) % 233280) / 233280) - 0.5;
  const out = [start];
  for (let i = 1; i < n; i++) out.push(+(out[i - 1] * (1 + drift + rand() * vol * 2)).toFixed(2));
  return out;
}

// `day` is today's % change; the day's line is bent to end there, so every sentence matches the cards.
const COMPANIES = {
  INDG: { name: "Indigo Mills", start: 412, seed: 11, drift: 0.0011, day: 0.9 },
  LOOM: { name: "Loomworks", start: 1288, seed: 23, drift: 0.0019, day: 1.8 },
  SUTR: { name: "Sutra Retail", start: 236, seed: 37, drift: -0.0006, day: -1.2 },
  BAGR: { name: "Bagru Logistics", start: 98.5, seed: 51, drift: 0.0004, day: 0.3 },
  KHDI: { name: "Khadi Digital", start: 640, seed: 67, drift: 0.0024, day: 2.6 },
};
type Sym = keyof typeof COMPANIES;
const year = (s: Sym) => walk(COMPANIES[s].seed, COMPANIES[s].start, 240, COMPANIES[s].drift);
const last = (a: number[]) => a[a.length - 1];
const dayLine = (s: Sym) => {
  const raw = walk(COMPANIES[s].seed + 5, last(year(s)), 40, 0, 0.003);
  const want = 1 + COMPANIES[s].day / 100;
  const got = last(raw) / raw[0];
  return raw.map((v, i) => +(v * (1 + ((want / got - 1) * i) / (raw.length - 1))).toFixed(2));
};
// The day starts at the last close and every longer range ends at today's price.
const series = (s: Sym) => {
  const d = dayLine(s);
  const y = [...year(s), last(d)];
  return { "1D": d, "1M": y.slice(-22), "6M": y.slice(-125), "1Y": y };
};
const pct = (a: number[]) => ((last(a) - a[0]) / a[0]) * 100;
const signed = (n: number) => `${n >= 0 ? "up" : "down"} ${Math.abs(n).toFixed(1)}%`;
const inr = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const today = (s: Sym) => {
  const d = dayLine(s);
  return { symbol: s, name: COMPANIES[s].name, price: last(d), change: pct(d), spark: d };
};
const khdi = { y: series("KHDI")["1Y"], d: dayLine("KHDI") };
const yearChange = { INDG: pct(year("INDG")), SUTR: pct(year("SUTR")) };
const stock = (s: Sym, range = "1D", stats?: { label: string; value: string }[]): MessagePart => ({
  id: `stock-${s}`,
  kind: "stock",
  data: { symbol: s, name: COMPANIES[s].name, series: series(s), defaultRange: range, currency: "INR", locale: "en-IN", stats, source: "Demo data. Not a real share." },
});

export type Script = { id: string; title: string; question: string; answer: string; parts: MessagePart[]; sources: ChatMessage["sources"] };

const SRC = (id: string, title: string, meta: string) => ({ id, title, meta });

export const SCRIPTS: Script[] = [
  {
    id: "today",
    title: "Indigo Mills, Loomworks and Sutra today",
    question: "How are Indigo Mills, Loomworks and Sutra Retail doing today?",
    answer: "Two of the three are up. **Loomworks** leads after it raised its delivery forecast this morning; **Sutra Retail** slipped with the rest of the retail shares.",
    parts: [stock("LOOM"), stock("INDG"), stock("SUTR")],
    sources: [SRC("s1", "Loomworks raises its delivery forecast", "Demo newswire, 9:40 am"), SRC("s2", "Retail shares fall on weak footfall data", "Demo market desk, 1:15 pm")],
  },
  {
    id: "quote",
    title: "A closer look at Khadi Digital",
    question: "Give me a closer look at Khadi Digital.",
    answer: `Khadi Digital is ${signed(pct(khdi.y))} over the year and ${signed(COMPANIES.KHDI.day)} today, at ${inr(last(khdi.d))}.`,
    parts: [
      stock("KHDI", "1Y", [
        { label: "Day range", value: `${inr(Math.min(...khdi.d))} – ${inr(Math.max(...khdi.d))}` },
        { label: "Year range", value: `${inr(Math.min(...khdi.y))} – ${inr(Math.max(...khdi.y))}` },
        { label: "Market value", value: "₹18,400 cr" },
        { label: "Price to earnings", value: "41.2" },
      ]),
    ],
    sources: [SRC("s3", "Khadi Digital, quarterly results", "Demo filing, 14 Nov")],
  },
  {
    id: "day",
    title: "Bagru Logistics, the day in detail",
    question: "Walk me through Bagru Logistics' day.",
    answer: `A quiet day. Bagru Logistics stayed in a narrow range and closed ${signed(COMPANIES.BAGR.day)}.`,
    parts: [stock("BAGR", "1D")],
    sources: [SRC("s4", "Intraday prices", "Demo exchange feed, delayed 15 minutes")],
  },
  {
    id: "compare",
    title: "Indigo Mills against Sutra Retail",
    question: "Compare Indigo Mills and Sutra Retail this year.",
    answer: `Indigo Mills is ${signed(yearChange.INDG)} this year; Sutra Retail is ${signed(yearChange.SUTR)}.`,
    parts: [{ id: "cmp", kind: "compare", data: { period: "this year", from: "January", to: "December", source: "Demo data. Not real shares.", series: [{ symbol: "INDG", name: "Indigo Mills", values: year("INDG") }, { symbol: "SUTR", name: "Sutra Retail", values: year("SUTR") }] } }],
    sources: [SRC("s5", "Closing prices, January to December", "Demo exchange feed")],
  },
  {
    id: "watchlist",
    title: "My watchlist",
    question: "How's my watchlist?",
    answer: "Four of your five shares are up today. Khadi Digital is the biggest mover.",
    parts: [{ id: "wl", kind: "watchlist", data: { currency: "INR", locale: "en-IN", source: "Demo data. Not real shares.", items: (Object.keys(COMPANIES) as Sym[]).map(today) } }],
    sources: [SRC("s6", "Your watchlist", "Saved in your account")],
  },
  {
    id: "market",
    title: "How the market closed",
    question: "How did the market close?",
    answer: "A calm close. The broad index edged up and mid-sized companies did better; textile shares slipped.",
    parts: [
      {
        id: "mk",
        kind: "market",
        data: {
          title: "Thursday, 17 December",
          locale: "en-IN",
          note: "Shares rose after the demo central bank kept rates unchanged.",
          source: "Demo data. Not a real market.",
          indices: [
            { name: "Demo 50", value: 24_812.4, change: 0.42, spark: walk(3, 24_700, 40, 0.0001, 0.002) },
            { name: "Demo Midcap", value: 56_204.1, change: 0.88, spark: walk(5, 55_700, 40, 0.0002, 0.002) },
            { name: "Demo Textiles", value: 8_412.7, change: -0.31, spark: walk(7, 8_440, 40, -0.0001, 0.002) },
          ],
          movers: (Object.keys(COMPANIES) as Sym[]).map((s) => ({ symbol: s, name: COMPANIES[s].name, change: today(s).change })),
        },
      },
    ],
    sources: [SRC("s7", "Closing levels", "Demo exchange feed, 3:30 pm")],
  },
];
