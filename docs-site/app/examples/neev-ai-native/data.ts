// The quick starts and what Neev answers. Everything here is made up. Replace `respond` with your
// own AI and keep the rest.
import { createMockResponder, type ChatMessage, type IconSource, type MockReply, type ModelOption, type Source } from "@amanthakur/neev";
import { lightbulb, listChecks, translate } from "@amanthakur/neev/icons";

export const MODELS: ModelOption[] = [
  { id: "fast", label: "Neev Fast", description: "Quick answers for everyday questions" },
  { id: "deep", label: "Neev Deep", description: "Thinks first. Better for plans and code", badge: "Slower" },
];

type Idea = { ask: string; answer: string; sources?: Source[] };
export type Start = { id: string; label: string; icon: IconSource; hint: string; ideas: Idea[] };

export const STARTS: Start[] = [
  {
    id: "write",
    label: "Help me write",
    icon: "pen",
    hint: "What are you writing, and who is it for?",
    ideas: [
      {
        ask: "Write a thank-you note to a teacher",
        answer: "Dear Mrs Rao,\n\nThank you for staying back with me after class this term. I used to skip the last problem on every page. Now I start with it.\n\nI hope next year’s class knows how lucky it is.\n\nWith thanks,\nMeera\n\nChange the middle line to something only she would remember. That is the part she will keep.",
      },
      {
        ask: "Say no to a meeting, kindly",
        answer: "Hi Kabir,\n\nThank you for asking me. I can’t join on Thursday, and I don’t think you need me to decide. Could you send me the two options after? I’ll reply the same day.\n\nMeera",
      },
      {
        ask: "Make my message to the landlord firmer",
        answer: "Hello Mr Shah,\n\nThe kitchen tap has leaked since 2 December, and I wrote about it on the 4th and the 11th. Please have it repaired by **Friday 8 January**.\n\nIf that is not possible, tell me by Tuesday, and I will arrange a plumber and send you the bill.\n\nMeera Iyer\n\nI kept it polite and added dates, because dates are what make it firm. Check your rent agreement before you send the last line.",
      },
    ],
  },
  {
    id: "summarise",
    label: "Summarise",
    icon: "book",
    hint: "Paste some text, or add a file with the plus button",
    ideas: [
      {
        ask: "Summarise yesterday’s planning notes",
        answer: "**Decided:** the reading room opens on 1 February, on weekends only.[1]\n\n**Still open:** who keeps the keys, and whether children under ten need an adult.[2]\n\n**Yours to do:** ask the school for 40 chairs by Friday.[1]",
        sources: [
          { id: "1", title: "Planning notes", meta: "24 December, page 1", excerpt: "We open on 1 February, Saturday and Sunday only. Meera asks the school for 40 chairs by Friday.", highlight: "We open on 1 February" },
          { id: "2", title: "Planning notes", meta: "24 December, page 2", excerpt: "Keys: to be decided. Do children under ten need an adult with them?", highlight: "to be decided" },
        ],
      },
      {
        ask: "Give me the group chat in three lines",
        answer: "1. The picnic moved to **Sunday at 11**, because of Asha’s exam.\n2. Kabir brings the food. You said yes to **plates and water**.\n3. Nobody has answered Sunita’s question about the bus.",
      },
      {
        ask: "What changed in this rent agreement?",
        answer: "Three things are different from last year:\n\n| | Last year | This year |\n| --- | --- | --- |\n| Rent | ₹24,000 | ₹25,500 |\n| Notice | 1 month | **2 months** |\n| Painting | Owner pays | Shared |\n\nThe longer notice matters most if you may move. I can miss things in legal text, so read those three clauses yourself.",
      },
    ],
  },
  {
    id: "brainstorm",
    label: "Brainstorm",
    icon: lightbulb,
    hint: "What do you need ideas for?",
    ideas: [
      {
        ask: "Name a reading room for children",
        answer: "Five, from plain to playful:\n\n- **The Reading Room**\n- **Page One**\n- **Chhaya**, which means shade\n- **The Quiet Verandah**\n- **Once Upon a Chair**\n\nI would try **Page One**. It is easy to say on the phone, and children can spell it.",
      },
      {
        ask: "A rainy Sunday at home with two kids",
        answer: "**Morning:** build a post office from boxes. One child writes the letters, the other delivers them.\n\n**After lunch:** bake something that has to be shaped by hand.\n\n**When everyone is tired:** a film, but they must draw the ending before they see it.\n\nYou need boxes, paper and flour. No shopping.",
      },
      {
        ask: "Gifts under ₹1,000 for someone who reads",
        answer: "- A good clip-on lamp\n- A second-hand copy of a book **you** love, with a note inside\n- Twelve stamped postcards, already addressed to you\n- A notebook for the lines they want to keep\n\nThe second one costs the least and says the most.",
      },
    ],
  },
  {
    id: "code",
    label: "Code",
    icon: "code",
    hint: "Describe it, or paste the code that is giving you trouble",
    ideas: [
      {
        ask: "Sort a list of names in Python, ignoring capitals",
        answer: "```python\nnames = [\"meera\", \"Asha\", \"kabir\", \"Sunita\"]\nprint(sorted(names, key=str.casefold))\n# ['Asha', 'kabir', 'meera', 'Sunita']\n```\n\n`casefold` is like `lower`, but it also handles letters such as the German ß. `sorted` leaves your first list as it was.",
      },
      {
        ask: "Explain what this does: arr.filter(Boolean)",
        answer: "It keeps only the values that count as true.\n\n```js\n[3, 0, \"tea\", \"\", null].filter(Boolean)\n// [3, \"tea\"]\n```\n\nWatch out for **0** and **empty text**: they go too. If 0 is a real value for you, write `arr.filter((x) => x != null)`.",
      },
      {
        ask: "Centre a box on a page with CSS",
        answer: "```css\n.page {\n  display: grid;\n  min-height: 100dvh;\n  place-items: center;\n}\n```\n\nPut the box inside `.page`. `100dvh` follows the real height on phones, where the address bar comes and goes.",
      },
    ],
  },
];

export const MORE: Start[] = [
  {
    id: "plan",
    label: "Plan",
    icon: listChecks,
    hint: "What needs a plan, and by when?",
    ideas: [
      {
        ask: "Plan a move to a new flat in three weeks",
        answer: "**Week 1:** give notice, book the van, start with the shelf you never touch.\n\n**Week 2:** change your address at the bank and for gas, water and power. Pack everything but the kitchen.\n\n**Week 3:** kitchen last. Keep one bag with chargers, papers, medicine and tea.\n\nBook the van today. It is the one thing that runs out.",
      },
      {
        ask: "A study plan for an exam in ten days",
        answer: "**Days 1 to 6:** one chapter a day. Read it, close the book, write down what you remember.\n\n**Days 7 to 9:** an old paper each morning, and only your mistakes in the afternoon.\n\n**Day 10:** your own notes, and sleep.\n\nTell me the chapters and I will put them in order, hardest first.",
      },
      {
        ask: "Cook dinner for eight without panic",
        answer: "Choose one dish that waits, like dal or a baked rice. Add one thing made the day before, and one thing you buy.\n\n- **Yesterday:** the sweet, the chutney\n- **5 pm:** the main dish, off the heat by 7\n- **7:30:** warm the bread, sit down\n\nIf anything needs you at the stove while people eat, leave it out.",
      },
    ],
  },
  {
    id: "translate",
    label: "Translate",
    icon: translate,
    hint: "Paste the words, and say which language",
    ideas: [
      { ask: "How do I say “the shop is closed today” in Hindi?", answer: "**आज दुकान बंद है।**\n\nYou say it *aaj dukaan band hai*. For a sign on the door, add **कृपया कल आइए**, “please come tomorrow”." },
      { ask: "Say “see you on Monday” in French", answer: "**À lundi !**\n\nIt works with friends and at work. In a formal letter, write *Au plaisir de vous revoir lundi*." },
      { ask: "What does “jugaad” mean in English?", answer: "A clever fix made from what you have. “Workaround” is close, but it misses the pride in it. Most writers keep **jugaad** and explain it once." },
    ],
  },
];

export const ALL = [...STARTS, ...MORE];
const LIST = ALL.flatMap((s) => s.ideas.map((idea) => ({ start: s, idea })));
const find = (ask: string) => LIST.find((x) => x.idea.ask === ask);

/** After an answer: the other two ideas from the same quick start. */
export function nextIdeas(messages: ChatMessage[]) {
  const ask = messages.findLast((m) => m.role === "user")?.content ?? "";
  const hit = find(ask);
  const from = hit ? hit.start.ideas : [STARTS[0].ideas[0], STARTS[2].ideas[0], STARTS[3].ideas[0]];
  const asked = new Set(messages.map((m) => m.content));
  return from.filter((i) => !asked.has(i.ask)).map((i) => ({ prompt: i.ask, icon: hit?.start.icon }));
}

/** What Neev says aloud. Short, because people have to listen to all of it. */
export function spoken(q: string) {
  const s = q.toLowerCase();
  if (/hello|hi\b|namaste/.test(s)) return "Hello! Ask me for an idea, a plan, or a few words to send someone.";
  if (/plan|weekend|sunday/.test(s)) return "For a slow Sunday, choose one thing outside and one thing at home. A walk before ten, then something you cook together.";
  if (/name|idea/.test(s)) return "For the reading room, I like Page One. It is short, and children can spell it.";
  if (/write|message|note/.test(s)) return "Try this. Thank you for staying back with me this term. I used to skip the last problem. Now I start with it.";
  return "This is an example, so I only know a few things. Ask me to plan a Sunday, name a reading room, or write a note.";
}
export const SAY = ["Plan a slow Sunday", "Name a reading room", "Write a thank-you note"];

const answer = (messages: ChatMessage[]): MockReply => {
  const last = messages.at(-1)!;
  if (last.attachments?.length) return { text: `I have **${last.attachments.map((a) => a.name).join("**, **")}**. This example can’t open files or listen to notes. In your own app they go to your AI with the message.` };
  const hit = find(last.content);
  if (hit) return { script: [{ wait: 650 }], text: hit.idea.answer, sources: hit.idea.sources };
  return { script: [{ wait: 500 }], text: "I would love to help with that, but this is an example with ready answers. Pick one of the ideas under the box, or connect your own AI in `data.ts`." };
};
export const respond = createMockResponder(answer, { speed: 15 });

const said = (id: string, ask: string): ChatMessage[] => [
  { id: `${id}-u`, role: "user", content: ask, status: "done" },
  { id: `${id}-a`, role: "assistant", content: find(ask)!.idea.answer, sources: find(ask)!.idea.sources, status: "done" },
];
/** A chat is known by the id of its first message. */
export type Chat = { id: string; when: string; title: string; saved: boolean; messages: ChatMessage[] };
export const PAST: Chat[] = [
  { id: "p1-u", when: "Yesterday", title: "Name a reading room for children", saved: true, messages: said("p1", "Name a reading room for children") },
  { id: "p2-u", when: "Yesterday", title: "Summarise yesterday’s planning notes", saved: false, messages: said("p2", "Summarise yesterday’s planning notes") },
  { id: "p3-u", when: "Last week", title: "Plan a move to a new flat in three weeks", saved: true, messages: said("p3", "Plan a move to a new flat in three weeks") },
  { id: "p4-u", when: "Last week", title: "Centre a box on a page with CSS", saved: false, messages: said("p4", "Centre a box on a page with CSS") },
];
