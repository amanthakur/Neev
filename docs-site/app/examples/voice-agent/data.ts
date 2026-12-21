// The voice agent's scripted answers, and a small store for recordings in this browser (IndexedDB).
// Nothing leaves the device. All names and numbers are made up.

export type Turn = { id: string; who: "you" | "agent"; text: string; at: number; ms?: number; interrupted?: boolean; typed?: boolean };

const REPLIES: [RegExp, string][] = [
  [/\b(hi|hello|hey|namaste)\b/i, "Hello! I can tell you about sales, stock and orders. What would you like to know?"],
  [/\b(sold|sell|sales|best)\b/i, "Indigo block-print stoles sold best this week: 142, up 18 percent. Most went to repeat buyers in Jaipur."],
  [/\b(stock|left|inventory)\b/i, "You have 310 stoles left, about nine days of sales. Cushion covers are lower: 40, about four days."],
  [/\b(restock|order more|reorder)\b/i, "I can draft a restock order for 120 stoles from Asha Textiles. It would arrive Thursday. Shall I draft it?"],
  [/\b(yes|sure|do it|go ahead)\b/i, "Drafted. You’ll find it in Orders, waiting for your approval. I haven’t sent anything."],
  [/\b(report|summary|week)\b/i, "This week: 1.2 lakh rupees in sales, up 9 percent. 38 orders, two returns. Saturday was the busiest day."],
  [/\b(thank|thanks)\b/i, "You’re welcome. I’m here whenever you need me."],
];

export function replyTo(text: string) {
  return REPLIES.find(([r]) => r.test(text))?.[1] ?? "I can help with sales, stock, restocking and weekly reports. Try asking what sold best this week.";
}

export const SUGGESTIONS = ["What sold best this week?", "How much stock is left?", "Give me the weekly report"];

/* ---------- Recordings, kept in this browser ---------- */

export type StoredRecording = { id: string; name: string; at: number; duration: number; type: string; blob: Blob; transcript?: string };

const DB = "neev-voice-example";
const STORE = "recordings";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const r = fn(db.transaction(STORE, mode).objectStore(STORE));
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
export const recordings = {
  all: async () => ((await tx("readonly", (s) => s.getAll())) as StoredRecording[]).sort((a, b) => b.at - a.at),
  put: (r: StoredRecording) => tx("readwrite", (s) => s.put(r)),
  remove: (id: string) => tx("readwrite", (s) => s.delete(id)),
};
