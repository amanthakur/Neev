"use client";

// A chat beside the document it works on. The chat explains; the canvas holds the result. Every
// edit waits to be kept or undone. The answers are scripted; replace `respond` with your own AI.
import { useEffect, useRef, useState } from "react";
import {
  AiMark,
  Button,
  ChangeReview,
  ChatComposer,
  ChatThread,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DocumentCanvas,
  PromptSuggestions,
  SegmentedControl,
  ThemeToggle,
  Toaster,
  createMockResponder,
  toast,
  useChat,
  type ChangeState,
  type ChatMessage,
} from "@amanthakur/neev";
import "./ai-workspace.css";

type Row = { id: string; name: string; pieces: number; cost: number };

const ROWS: Row[] = [
  { id: "indigo", name: "Indigo dabu bedsheet", pieces: 40, cost: 92_000 },
  { id: "runner", name: "Sanganeri runner", pieces: 60, cost: 43_500 },
  { id: "quilt", name: "Kantha quilt", pieces: 8, cost: 32_600 },
  { id: "stole", name: "Hand-printed stole", pieces: 20, cost: 16_500 },
];
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const FIRST = "Namaste Ramesh ji, please process the attached order. Could the bedsheets come first, by 12 January?";
const WARM = "Namaste Ramesh ji, your indigo sold out twice this month and customers keep asking for more. Could the bedsheets come first, by 12 January?";
const SHORT = "Namaste Ramesh ji, please send the bedsheets first, by 12 January.";
const HINDI = "नमस्ते रमेश जी, इस महीने आपका इंडिगो दो बार बिक गया। क्या चादरें 12 जनवरी तक पहले आ सकती हैं?";

type Edit = { note?: string; reason?: string; drop?: string; doing: string; reply: string };

/** What each request does to the document, and what Neev says about it. */
function plan(text: string): Edit {
  const q = text.toLowerCase();
  if (/hindi|हिंदी/.test(q)) return { note: HINDI, reason: "In Hindi", doing: "Translating the note", reply: "The note is in Hindi now. I kept the date and the request the same. Keep it or undo it in the document." };
  if (/short/.test(q)) return { note: SHORT, reason: "Shorter", doing: "Shortening the note", reply: "Cut to one sentence. The date and the request are still there." };
  if (/warm|kind|friend/.test(q)) return { note: WARM, reason: "Warmer opening", doing: "Rewriting the note to Bagru", reply: "I opened with how well his indigo sold. The request itself hasn’t changed." };
  if (/stole/.test(q)) return { drop: "stole", doing: "Updating the order", reply: "Left out the stoles. That saves **₹16,500**, so the order is now **₹1,68,100**." };
  return { doing: "Reading the plan", reply: "In this example I can make the note shorter or warmer, put it in Hindi, or leave out the stoles." };
}

const respond = createMockResponder((messages) => ({ script: [{ wait: 1500 }], text: plan(messages[messages.length - 1].content).reply }), { speed: 16 });

const START: ChatMessage[] = [
  { id: "u1", role: "user", content: "Plan the January restock from December sales. Keep it under ₹2 lakh." },
  {
    id: "a1",
    role: "assistant",
    status: "done",
    parts: [
      {
        id: "t",
        kind: "thinking",
        data: {
          durationMs: 9000,
          steps: [
            { id: "1", title: "Read 1,204 December orders", status: "done" },
            { id: "2", title: "Checked the stock count from 21 December", status: "done" },
            { id: "3", title: "Compared 3 price lists", status: "done" },
          ],
        },
      },
    ],
    content:
      "# Restock four prints, for ₹1,84,600\n\nIndigo dabu sold out twice in December, so it takes almost half the budget [1]. I left out madder red, because you still have 11 weeks of it [2].\n\nBagru raises its prices on 5 January, so the order should go out this week [3].",
    sources: [
      { id: "s1", title: "December orders", meta: "1,204 rows" },
      { id: "s2", title: "Stock count", meta: "21 December" },
      { id: "s3", title: "Bagru price list", meta: "Page 2" },
    ],
  },
  { id: "u2", role: "user", content: "Make the note to the dye house warmer." },
  { id: "a2", role: "assistant", status: "done", content: "I opened with how well his indigo sold. The request itself hasn’t changed." },
];

export function AiWorkspace() {
  const chat = useChat({ respond, initialMessages: START });
  const [rows, setRows] = useState(ROWS);
  const [note, setNote] = useState({ before: FIRST, after: WARM, reason: "Warmer opening", state: "pending" as ChangeState });
  const [version, setVersion] = useState(3);
  const [doing, setDoing] = useState<string | null>(null);
  const [view, setView] = useState("chat");
  const [confirm, setConfirm] = useState(false);
  const [sent, setSent] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const total = rows.reduce((t, r) => t + r.cost, 0);
  const ask = (text: string) => {
    const edit = plan(text);
    chat.send(text);
    setDoing(edit.doing);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setDoing(null);
      if (edit.note) {
        const next = edit.note;
        setNote((n) => ({ before: n.state === "undone" ? n.before : n.after, after: next, reason: edit.reason ?? "", state: "pending" }));
      }
      if (edit.drop) setRows((all) => all.filter((r) => r.id !== edit.drop));
      if (edit.note || edit.drop) setVersion((v) => v + 1);
    }, 1500);
  };

  return (
    <main className="aw" data-view={view}>
      <section className="aw__chat" aria-label="Chat with Neev">
        <header className="aw__bar">
          <AiMark size="sm" />
          <h1>January restock plan</h1>
          <ThemeToggle />
        </header>
        <ChatThread headingLevel={2} className="aw__thread" messages={chat.messages} activity={doing ?? chat.activity} assistantName="Neev" onRetry={chat.retry} onFeedback={chat.setFeedback} label="Chat about the plan" />
        <div className="aw__ask">
          <PromptSuggestions layout="chips" label="Try" onPick={ask} suggestions={[{ prompt: "Make the note shorter" }, { prompt: "Put it in Hindi" }, { prompt: "Leave out the stoles" }]} />
          <ChatComposer onSend={ask} busy={chat.status === "streaming"} onStop={chat.stop} attachments placeholder="Ask for a change" disclaimer="Neev can make mistakes. Answers are scripted in this example." />
        </div>
      </section>

      <DocumentCanvas
        className="aw__canvas"
        title="January restock plan"
        meta={`Version ${version}`}
        working={doing}
        actions={
          <>
            <Button size="sm" onClick={() => toast.success("Link copied")}>
              Share
            </Button>
            <Button size="sm" variant="primary" disabled={sent || !!doing} onClick={() => setConfirm(true)}>
              {sent ? "Sent" : "Send to Bagru"}
            </Button>
          </>
        }
      >
        <h2>January restock plan</h2>
        <p className="aw__quiet">For Bagru dye house. Budget ₹2,00,000.</p>
        <table className="aw__table">
          <thead>
            <tr>
              <th scope="col">Print</th>
              <th scope="col">Pieces</th>
              <th scope="col">Cost</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.name}</th>
                <td>{r.pieces}</td>
                <td>{rupees(r.cost)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              <td>{rows.reduce((t, r) => t + r.pieces, 0)}</td>
              <td>{rupees(total)}</td>
            </tr>
          </tfoot>
        </table>
        <h3>Note to the dye house</h3>
        <ChangeReview
          before={note.before}
          after={note.after}
          state={note.state}
          reason={note.reason}
          by="Neev"
          onKeep={() => setNote((n) => ({ ...n, state: "kept" }))}
          onUndo={() => setNote((n) => ({ ...n, state: "undone" }))}
        />
        <h3>Before it goes out</h3>
        <p>Check the double bedsheet count with Meera. The stock sheet and the shelf count differ by 4.</p>
      </DocumentCanvas>

      <div className="aw__switch">
        <SegmentedControl
          label="View"
          fullWidth
          value={view}
          onValueChange={setView}
          options={[
            { value: "chat", label: "Chat" },
            { value: "document", label: "Document" },
          ]}
        />
      </div>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent title={`Send this order for ${rupees(total)}?`} description="You can’t cancel after the dye house confirms it.">
          <DialogFooter>
            <DialogClose variant="ghost">Not yet</DialogClose>
            <Button
              variant="primary"
              onClick={() => {
                setConfirm(false);
                setSent(true);
                toast.success("Order sent to Bagru");
              }}
            >
              Send order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Toaster />
    </main>
  );
}
