// What the AI examples can point at, and how Neev answers. All of it is made up.
import { createMockResponder, type AskExtras, type AskTool, type Attachment, type Idea, type Mention, type ModelOption } from "@amanthakur/neev";

export const MENTIONS: Mention[] = [
  { id: "call-bagru", label: "Call with Bagru dye house", meta: "Today", icon: "phone", group: "Calls" },
  { id: "call-pune", label: "Call with the Pune shop", meta: "Monday", icon: "phone", group: "Calls" },
  { id: "o-2291", label: "Order 2291", meta: "Kabir Mehta", icon: "box", group: "Orders" },
  { id: "o-2304", label: "Order 2304", meta: "Ananya Iyer", icon: "box", group: "Orders" },
  { id: "f-stock", label: "January stock count", meta: "Table", icon: "table", group: "Files" },
  { id: "f-price", label: "Bagru price list", meta: "PDF", icon: "doc", group: "Files" },
  { id: "f-photos", label: "Indigo dabu photos", meta: "12 photos", icon: "image", group: "Files" },
];

export const MODELS: ModelOption[] = [
  { id: "fast", label: "Neev Fast", description: "Quick answers for everyday questions" },
  { id: "deep", label: "Neev Deep", description: "Thinks first. Better for numbers and plans", badge: "Slower" },
];

export const TOOLS: AskTool[] = [
  { id: "web", label: "Search the web", icon: "globe", description: "For prices, rules and news" },
  { id: "shop", label: "Use shop records", icon: "book", description: "Orders, stock and customers" },
  { id: "chart", label: "Draw charts", icon: "chart", description: "When numbers are easier to see" },
  { id: "hindi", label: "Reply in Hindi", icon: "chat", description: "Handy for notes to Bagru" },
];

export const NEXT: Idea[] = [
  { prompt: "Turn it into a document", icon: "doc" },
  { prompt: "Put it in Hindi", icon: "globe" },
  { prompt: "Make it shorter", icon: "edit" },
  { prompt: "Write a message to Ramesh about it", label: "Tell Ramesh", icon: "mail" },
];

/** Mentions, files and voice notes travel with a message as its attachments. */
export const pack = ({ mentions, files }: Pick<AskExtras, "mentions" | "files">): Attachment[] => [...mentions.map((m) => ({ id: m.id, name: m.label, icon: m.icon ?? ("doc" as const) })), ...files];

const ORDER = "Here is the order from your call with Ramesh:\n\n| Print | Pieces | Cost |\n| --- | --- | --- |\n| Indigo dabu bedsheet | 40 | ₹92,000 |\n| Sanganeri runner | 60 | ₹43,500 |\n| Kantha quilt | 8 | ₹32,600 |\n\nThat is **₹1,68,100**. He asked for half in advance and can deliver by 12 January. Nothing has been sent.";

export const respond = createMockResponder(
  (messages) => {
    const last = messages[messages.length - 1];
    const q = last.content.toLowerCase();
    const has = (id: string) => last.attachments?.some((a) => a.id === id);
    if (last.attachments?.some((a) => a.type?.startsWith("audio/"))) return { text: "Your voice note is here. This example can’t listen to recordings, but in your own app it would go to your model with the message." };
    if (last.attachments?.some((a) => a.file)) return { text: `I have **${last.attachments.filter((a) => a.file).map((a) => a.name).join("**, **")}**. This example can’t read files. In your own app they reach your model with the message.` };
    if (/hindi|हिंदी/.test(q)) return { text: "नमस्ते रमेश जी, कृपया 40 इंडिगो चादरें, 60 रनर और 8 रज़ाइयाँ भेज दें। क्या चादरें 12 जनवरी तक पहले आ सकती हैं?" };
    if (/document/.test(q)) return { text: "I made **Order for Bagru, January** with the table, the total and the delivery date. It is a draft in Files." };
    if (/short/.test(q)) return { text: "40 bedsheets, 60 runners and 8 quilts from Bagru by 12 January, for **₹1,68,100**. Half is due now." };
    if (/ramesh|message/.test(q)) return { text: "Namaste Ramesh ji, please go ahead with 40 bedsheets, 60 runners and 8 quilts. Could the bedsheets come first, by 12 January?\n\nThis is a draft. It goes only when you send it." };
    if (has("call-bagru") || /order from|this call|summar/.test(q)) return { script: [{ wait: 700 }], text: ORDER };
    if (/late|two customers|quilt/.test(q) || has("o-2291") || has("o-2304")) return { text: "Two quilts are late: **Kabir Mehta’s** (4 days) and **Ananya Iyer’s** (2 days). Both left Jaipur this morning.\n\nI drafted a note to each with the new date and a small apology. Neither has been sent." };
    if (/restock|january|stock/.test(q) || has("f-stock")) return { text: "Indigo dabu sold out twice in December, so I would start there: **40 bedsheets** and **60 runners** from Bagru. Madder red can wait, because you still have 11 weeks of it.\n\nThis comes to **₹1,68,100**, inside your ₹2,00,000 budget." };
    if (/price/.test(q) || has("f-price")) return { text: "Bagru’s new prices start on 5 January. Bedsheets go up 6% and runners stay the same, so ordering this week saves about **₹5,500**." };
    return { text: "This is an example, so I only know a few things. Try **Plan the January restock**, or type @ and pick the call with Bagru dye house." };
  },
  { speed: 16 },
);
