// Sample data for the example dashboard: a small block-print textile studio in Jaipur.
// Swap it for your own API. Everything comes from a fixed seed, so server and browser match.

export type OrderStatus = "Paid" | "Shipped" | "Pending" | "Refunded";
export type Channel = "Website" | "Marketplace" | "Wholesale" | "Studio store";
export type Order = { id: string; customer: string; city: string; item: string; channel: Channel; status: OrderStatus; amount: number; date: string };

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
const rand = seeded(7);
const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];

const PEOPLE = ["Ananya Rao", "Kabir Mehta", "Ishita Verma", "Rohan Das", "Meera Iyer", "Arjun Nair", "Zoya Khan", "Vikram Shah", "Priya Menon", "Dev Malhotra", "Sana Qureshi", "Nikhil Joshi", "Tara Kapoor", "Aditya Bose", "Leela Pillai", "Farhan Ali"];
const CITIES = ["Jaipur", "Mumbai", "Bengaluru", "Delhi", "Pune", "Kochi", "Kolkata", "Hyderabad"];
const ITEMS: [string, number][] = [["Indigo dabu bedsheet", 3200], ["Sanganeri table runner", 1450], ["Bagru cushion covers, set of 4", 2400], ["Block-print kurta fabric, 2.5 m", 1850], ["Kantha quilt", 6800], ["Hand-printed stole", 1200], ["Ajrakh napkins, set of 6", 980]];
const CHANNELS: Channel[] = ["Website", "Website", "Website", "Marketplace", "Marketplace", "Wholesale", "Studio store"];
const STATUSES: OrderStatus[] = ["Paid", "Paid", "Shipped", "Shipped", "Shipped", "Pending", "Refunded"];

export const orders: Order[] = Array.from({ length: 64 }, (_, i) => {
  const [item, price] = pick(ITEMS);
  const qty = 1 + Math.floor(rand() * 3);
  const channel = pick(CHANNELS);
  const day = new Date(Date.UTC(2026, 11, 14) - Math.floor(i * 0.9 + rand() * 2) * 86_400_000);
  return {
    id: `NV-${4821 - i}`,
    customer: pick(PEOPLE),
    city: pick(CITIES),
    item,
    channel,
    status: pick(STATUSES),
    amount: price * qty * (channel === "Wholesale" ? 6 : 1),
    date: day.toISOString().slice(0, 10),
  };
});

export const monthly = (
  [
    ["Jan", 312000, 268000], ["Feb", 298000, 281000], ["Mar", 356000, 302000], ["Apr", 341000, 318000],
    ["May", 389000, 330000], ["Jun", 402000, 341000], ["Jul", 377000, 352000], ["Aug", 421000, 360000],
    ["Sep", 455000, 371000], ["Oct", 512000, 388000], ["Nov", 548000, 402000], ["Dec", 482300, 415000],
  ] as const
).map(([month, revenue, target]) => ({ month, revenue, target }));

export const byChannel = (["Website", "Marketplace", "Wholesale", "Studio store"] as Channel[]).map((channel) => ({
  channel,
  orders: orders.filter((o) => o.channel === channel).length,
}));

export const rupees = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
export const lakh = (n: number) => `₹${(n / 100000).toLocaleString("en-IN", { maximumFractionDigits: 1 })}L`;
