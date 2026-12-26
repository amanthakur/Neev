// What is said on the two example calls, and what Lekha writes down. Everything is made up.
import { OTHERS, who as person, type PersonId } from "./people";

export type NoteKind = "decision" | "task" | "question";
/** `them` is whoever you called, so any person can be on the one-to-one call. */
type Who = PersonId | "them";
type RawNote = { id: string; kind: NoteKind; line: number; text: string; owner?: Who; due?: string; sum?: string };
type RawLine = { who: Who; text: string; /** The call waits here until you have answered Lekha. */ asks?: boolean; share?: "start" | "end" };
type RawCall = { title: string; lines: RawLine[]; notes: RawNote[] };

const ONE: RawCall = {
  title: "New boxes for the lamps",
  lines: [
    { who: "them", text: "Hi Meera! Can you see me?" },
    { who: "you", text: "I can. Before we start, shall we let Lekha take notes?", asks: true },
    { who: "them", text: "So, the new boxes. The printer sent two samples this morning." },
    { who: "you", text: "I liked the one without plastic. Is it strong enough for the lamps?" },
    { who: "them", text: "It is. I dropped it down the stairs three times and the lamp still works." },
    { who: "you", text: "Then let us go with the paper box." },
    { who: "them", text: "Great. It costs 14 rupees more for each box." },
    { who: "you", text: "That is fine, if we order 500 at once." },
    { who: "them", text: "I will ask the printer for a final price by Tuesday." },
    { who: "you", text: "And I will write the small card that goes inside." },
    { who: "them", text: "One thing I don’t know yet. Can we print Hindi and English on the same side?" },
    { who: "you", text: "Ask them when you call. If not, we use both sides." },
    { who: "them", text: "Done. I will send you a photo on Tuesday." },
    { who: "you", text: "Thank you. Talk soon!" },
  ],
  notes: [
    { id: "d1", kind: "decision", line: 5, text: "Use the paper box, without plastic", sum: "You chose the paper box without plastic. It survived three falls down the stairs with a lamp inside." },
    { id: "d2", kind: "decision", line: 7, text: "Order 500 boxes at once", sum: "Each box costs ₹14 more, which is fine if you order 500 at once." },
    { id: "t1", kind: "task", line: 8, text: "Ask the printer for a final price", owner: "them", due: "Tuesday" },
    { id: "t2", kind: "task", line: 9, text: "Write the small card that goes inside", owner: "you" },
    { id: "q1", kind: "question", line: 10, text: "Can Hindi and English be printed on the same side?", sum: "The printer still has to say whether Hindi and English fit on one side." },
    { id: "t3", kind: "task", line: 12, text: "Send a photo of the sample", owner: "them", due: "Tuesday" },
  ],
};

const GROUP: RawCall = {
  title: "Opening the reading room",
  lines: [
    { who: "sunita", text: "Good, everyone is here. We open the reading room on 1 February." },
    { who: "you", text: "Before we start: Lekha, could you take the notes today?", asks: true },
    { who: "sunita", text: "First, the hours. Weekends only, or every day?" },
    { who: "kabir", text: "Weekends only for the first month. We are too few for every day." },
    { who: "sunita", text: "Agreed. Saturday and Sunday, ten to five." },
    { who: "dev", text: "Let me show you the budget.", share: "start" },
    { who: "dev", text: "We have 80,000 rupees. Shelves take 32,000 and books take 30,000." },
    { who: "farah", text: "I don’t see chairs in that list." },
    { who: "you", text: "I can ask the school. They have forty chairs they don’t use." },
    { who: "dev", text: "Perfect. Then we keep 18,000 for lights and paint.", share: "end" },
    { who: "asha", text: "I will design the poster. You will have it by Friday." },
    { who: "farah", text: "And I will talk to the two teachers about story hour." },
    { who: "kabir", text: "Do children under ten need an adult with them?" },
    { who: "sunita", text: "I am not sure. Let us ask the parents first." },
    { who: "kabir", text: "I will write to them tonight." },
    { who: "sunita", text: "Wonderful. Same time next week?" },
    { who: "you", text: "Works for me. Thank you, everyone." },
  ],
  notes: [
    { id: "d1", kind: "decision", line: 4, text: "Open on Saturday and Sunday, ten to five", sum: "The reading room opens on weekends only for the first month, from ten to five." },
    { id: "t1", kind: "task", line: 8, text: "Ask the school for forty chairs", owner: "you" },
    { id: "d2", kind: "decision", line: 9, text: "Keep ₹18,000 for lights and paint", sum: "Of the ₹80,000, shelves take ₹32,000 and books ₹30,000. The rest is for lights and paint, so the chairs should come from the school." },
    { id: "t2", kind: "task", line: 10, text: "Design the poster", owner: "asha", due: "Friday" },
    { id: "t3", kind: "task", line: 11, text: "Talk to the two teachers about story hour", owner: "farah" },
    { id: "q1", kind: "question", line: 12, text: "Do children under ten need an adult with them?", sum: "Nobody knew yet whether children under ten need an adult. The parents will be asked first." },
    { id: "t4", kind: "task", line: 14, text: "Write to the parents about children under ten", owner: "kabir", due: "Tonight" },
    { id: "d3", kind: "decision", line: 16, text: "Meet again next week, same time" },
  ],
};

export type CallKind = "one" | "group";
export type Line = { n: number; who: PersonId; text: string; at: number; end: number; asks?: boolean; share?: "start" | "end" };
export type Note = { id: string; kind: NoteKind; line: number; text: string; owner?: PersonId; due?: string; sum?: string };
export type Call = { kind: CallKind; title: string; people: PersonId[]; lines: Line[]; notes: Note[]; length: number };

/** Somebody who came later: after which line, and whose part they speak. Without a part they only say hello. */
export type Join = { id: PersonId; after: number; as?: PersonId };
/** Came when everything was said. */
export const TOO_LATE = 999;
const HELLOS = ["Hi! Thanks for adding me.", "Hello, everyone!", "Hi, I’m here now."];

/** The first part nobody speaks yet, so somebody you invite also has something to say. */
export function freePart(kind: CallKind, id: PersonId, people: PersonId[], joined: Join[]): PersonId | undefined {
  if (kind === "one") return undefined;
  const free = (["sunita", "kabir", "dev", "farah", "asha"] as PersonId[]).filter((r) => !people.includes(r) && !joined.some((j) => j.as === r));
  return OTHERS.includes(id) ? free.find((r) => r === id) : free[0];
}

/** The call with these people in it. Whoever isn't there says nothing, and nothing is noted for them. */
export function makeCall(kind: CallKind, first: PersonId[], joined: Join[] = []): Call {
  const raw = kind === "one" ? ONE : GROUP;
  const people = [...first, ...joined.map((j) => j.id)];
  const id = (w: Who): PersonId => (w === "them" ? first[0] : (joined.find((j) => j.as === w)?.id ?? w));
  const hears = (w: Who, n: number) => w === "you" || w === "them" || first.includes(w) || joined.some((j) => j.as === w && n > j.after);
  let at = kind === "one" ? 0.8 : 1.6;
  const lines: Line[] = [];
  const say = (l: Omit<Line, "at" | "end">) => {
    const end = at + 1.5 + l.text.length * 0.052;
    lines.push({ ...l, at, end });
    at = end + 0.55;
  };
  const hello = (n: number) => joined.forEach((j, i) => j.after === n && say({ n: n + (i + 1) / 100, who: j.id, text: HELLOS[i % HELLOS.length] }));
  hello(-1);
  raw.lines.forEach((l, n) => {
    if (hears(l.who, n)) say({ n, who: id(l.who), text: l.text, asks: l.asks, share: l.share });
    hello(n);
  });
  const said = new Set(lines.map((l) => l.n));
  const notes = raw.notes.filter((x) => said.has(x.line)).map((x) => ({ ...x, owner: x.owner && id(x.owner) }));
  return { kind, title: raw.title, people, lines, notes, length: at };
}

/** What stays after a call. It lives in this browser tab only. */
export type Kept = { kind: CallKind; people: PersonId[]; joined?: Join[]; heard: number[]; marks: number[]; wait: number; length: number };
const KEY = "neev-last-call";
export function keep(call: Kept) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(call));
  } catch {
    // Private windows can refuse storage. The notes page then shows the sample call.
  }
}
export function readKept(): string {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
export function forget() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing was stored.
  }
}
export const KIND_NAME: Record<NoteKind, string> = { decision: "Decision", task: "Task", question: "Open question" };
export const dueText = (n: Note) => (n.due ? (n.due === "Tonight" ? "tonight" : `by ${n.due}`) : "");
export const ownerName = (n: Note) => (n.owner ? (n.owner === "you" ? "You" : person(n.owner).first) : "");

/** Lekha answers from what she has heard so far, and says so when she hasn't heard it. */
export function askLekha(q: string, notes: Note[], recorded: boolean, people: PersonId[] = []): string {
  if (!recorded) return "I haven’t taken any notes yet, so I can’t say.";
  const s = q.toLowerCase();
  const say = (n: Note) => (n.kind === "task" ? `${ownerName(n)}: ${n.text[0].toLowerCase()}${n.text.slice(1)}${n.due ? `, ${dueText(n)}` : ""}` : n.text);
  const list = (head: string, some: Note[], none: string) => (some.length ? `${head}\n${some.map((n) => `• ${say(n)}`).join("\n")}` : none);
  const about = [...people, ...OTHERS].map(person).find((p) => s.includes(p.first.toLowerCase()));
  if (about) return list(`${about.first} took this on:`, notes.filter((n) => n.owner === about.id), `${about.first} hasn’t taken on a task yet.`);
  if (/\b(i|my|me)\b.*(do|task)|my task/.test(s)) return list("You took this on:", notes.filter((n) => n.owner === "you"), "You haven’t taken on a task yet.");
  if (/who|task|to do|does what/.test(s)) return list("Tasks so far:", notes.filter((n) => n.kind === "task"), "Nobody has taken on a task yet.");
  if (/open|question|unsure|unclear/.test(s)) return list("Still open:", notes.filter((n) => n.kind === "question"), "Nothing is open right now.");
  if (/decid|decision|agree/.test(s)) return list("Decided so far:", notes.filter((n) => n.kind === "decision"), "Nothing is decided yet.");
  if (/miss|happen|so far|summar|catch/.test(s)) return list("Here is what matters so far:", notes.slice(-4), "Only a hello so far. I will write down the first decision or task I hear.");
  return "I only know what was said on this call. Ask me about decisions, tasks, open questions, or a person.";
}
