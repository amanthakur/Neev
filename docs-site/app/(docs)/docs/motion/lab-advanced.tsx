"use client";

// Motion lab, part 2: a card that becomes its page, an AI answer's choreography, and the motion budget.
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AgentThinking, Button, Icon, Lozenge } from "@amanthakur/neev";

/* ---------- Card to detail ---------- */

const ORDERS = [
  { id: "1042", who: "Asha Textiles", total: "₹48,200", status: "Paid", tone: "success" as const, items: "120 indigo stoles, block printing" },
  { id: "1043", who: "Kabir Crafts", total: "₹12,900", status: "Packing", tone: "info" as const, items: "40 cushion covers" },
  { id: "1044", who: "Leela Home", total: "₹7,450", status: "Waiting", tone: "warning" as const, items: "15 table runners" },
];

type VT = { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };

export function CardDetail({ reduced }: { reduced: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const back = useRef<HTMLButtonElement>(null);
  const cardRefs = useRef(new Map<string, HTMLButtonElement>());
  const last = useRef<string | null>(null);

  // The card and the page share a name, so the browser moves one into the other.
  const change = (next: string | null) => {
    const d = document as Document & VT;
    const apply = () => flushSync(() => setOpen(next));
    if (!reduced && d.startViewTransition) d.startViewTransition(apply);
    else apply();
  };
  // Focus follows the view: into the page when it opens, back to the same card when it closes.
  useEffect(() => {
    if (open) {
      last.current = open;
      back.current?.focus();
    } else if (last.current) {
      cardRefs.current.get(last.current)?.focus();
    }
  }, [open]);

  const o = ORDERS.find((x) => x.id === open);
  return (
    <div className="ml-card">
      <div className="ml-stage" data-reduced={reduced || undefined}>
        {!o ? (
          <ul className="ml-orders">
            {ORDERS.map((x) => (
              <li key={x.id}>
                <button
                  type="button"
                  ref={(el) => {
                    if (el) cardRefs.current.set(x.id, el);
                  }}
                  className="ml-order"
                  style={{ viewTransitionName: `order-${x.id}` }}
                  onClick={() => change(x.id)}
                >
                  <span className="ml-order__id" style={{ viewTransitionName: `order-id-${x.id}` }}>
                    Order {x.id}
                  </span>
                  <strong style={{ viewTransitionName: `order-who-${x.id}` }}>{x.who}</strong>
                  <span className="ml-order__row">
                    <span style={{ viewTransitionName: `order-total-${x.id}` }}>{x.total}</span>
                    <Lozenge tone={x.tone}>{x.status}</Lozenge>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <article className="ml-detail" style={{ viewTransitionName: `order-${o.id}` }} aria-label={`Order ${o.id}`}>
            <Button
              ref={back}
              size="sm"
              variant="ghost"
              icon="chevron-left"
              onClick={() => change(null)}
            >
              All orders
            </Button>
            <span className="ml-order__id" style={{ viewTransitionName: `order-id-${o.id}` }}>
              Order {o.id}
            </span>
            <h3 style={{ viewTransitionName: `order-who-${o.id}` }}>{o.who}</h3>
            <p className="ml-detail__total" style={{ viewTransitionName: `order-total-${o.id}` }}>
              {o.total}
            </p>
            <p className="ml-detail__more">
              {o.items}. <Lozenge tone={o.tone}>{o.status}</Lozenge>
            </p>
          </article>
        )}
      </div>
      <p className="ml-note">
        The card grows into its page from exactly where it was, and shrinks back on the way out, so people never lose their place. Browsers without
        view transitions simply switch.
      </p>
    </div>
  );
}

/* ---------- AI answer, step by step ---------- */

const SOURCES = ["Sales, December", "Stock levels", "Returns log"];
const ANSWER =
  "Indigo block-print stoles sold best this week: 142, up 18% on last week. Most went to repeat buyers in Jaipur, so a restock note to them should land well. Stock covers about nine more days.";
const STAGES = ["Thinking", "Sources", "Writing", "Done"] as const;

export function AiChoreography({ reduced }: { reduced: boolean }) {
  const [stage, setStage] = useState(-1);
  const [shown, setShown] = useState(0);
  const [stopped, setStopped] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const words = ANSWER.split(" ");

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
  const run = () => {
    clear();
    setStopped(false);
    setShown(0);
    setStage(0);
    later(reduced ? 300 : 1100, () => setStage(1));
    later(reduced ? 450 : 1700, () => setStage(2));
    // About 40 words a second: quick enough to read along, never a wall of text at once.
    const start = reduced ? 600 : 1900;
    if (reduced) {
      // Whole sentences at a time instead of word by word.
      const cuts = ANSWER.split(/(?<=\.)\s/).reduce<number[]>((acc, s) => [...acc, (acc.at(-1) ?? 0) + s.split(" ").length], []);
      cuts.forEach((n, i) => later(start + i * 350, () => setShown(n)));
      later(start + cuts.length * 350, () => setStage(3));
    } else {
      words.forEach((_, i) => later(start + i * 25, () => setShown(i + 1)));
      later(start + words.length * 25 + 200, () => setStage(3));
    }
  };
  const stop = () => {
    clear();
    setStopped(true);
    setStage(3);
  };
  useEffect(() => clear, []);

  return (
    <div className="ml-card">
      <div className="ml-ai" data-reduced={reduced || undefined} data-stage={stage}>
        <p className="ml-ai__q">What sold best this week?</p>
        {stage === 0 && <AgentThinking variant="wave" label="Reading your sales" showTimer={false} />}
        {stage >= 1 && (
          <ul className="ml-ai__sources" aria-label="Sources">
            {SOURCES.map((s, i) => (
              <li key={s} style={{ animationDelay: `${i * 60}ms` }}>
                <Icon name="doc" /> {s}
              </li>
            ))}
          </ul>
        )}
        {stage >= 2 && (
          <p className="ml-ai__answer" aria-live="off">
            {words.slice(0, shown).join(" ")}
            {stage === 2 && <span className="ml-caret" aria-hidden="true" />}
          </p>
        )}
        {stage === 3 && (
          <p className="ml-ai__end" role="status">
            {stopped ? "Stopped. What’s here stays." : "Done in under 3 seconds."}
          </p>
        )}
      </div>
      <ol className="ml-timeline" aria-label="Stages">
        {STAGES.map((s, i) => (
          <li key={s} data-state={stage > i ? "done" : stage === i ? "now" : "todo"} aria-current={stage === i ? "step" : undefined}>
            {s}
          </li>
        ))}
      </ol>
      <div className="ml-bar">
        <Button size="sm" variant="primary" icon="play" onClick={run}>
          {stage === -1 ? "Ask" : "Ask again"}
        </Button>
        <Button size="sm" icon="stop" onClick={stop} disabled={stage < 0 || stage === 3}>
          Stop
        </Button>
      </div>
      <p className="ml-note">
        Each stage has one job: thinking shows it heard you, sources show where answers come from, words arrive at reading speed. Stop freezes it at
        once, and keeps what’s already written.
      </p>
    </div>
  );
}

/* ---------- Motion budget ---------- */

const N = 12;
const PLANS = [
  { id: "none", name: "All at once", gap: 0, verdict: "Fine, a little flat." },
  { id: "capped", name: "Capped stagger", gap: Math.min(30, 150 / (N - 1)), verdict: "Best: a quick ripple that’s done before you notice." },
  { id: "over", name: "Overdone", gap: 120, verdict: "Too slow: people wait for the list to finish arriving." },
] as const;

export function MotionBudget({ reduced }: { reduced: boolean }) {
  const [run, setRun] = useState(0);
  return (
    <div className="ml-card">
      <div className="ml-budget" data-reduced={reduced || undefined}>
        {PLANS.map((p) => {
          const total = Math.round(250 + p.gap * (N - 1));
          return (
            <section key={p.id} className="ml-budget__col" aria-label={p.name}>
              <header>
                <strong>{p.name}</strong>
                <span className="ml-budget__ms" data-bad={total > 500 || undefined}>
                  {total.toLocaleString()}ms
                </span>
              </header>
              <ul key={run} data-run={run > 0 || undefined}>
                {Array.from({ length: N }, (_, i) => (
                  <li key={i} style={{ animationDelay: `${i * p.gap}ms` }} />
                ))}
              </ul>
              <p className="ml-note">{p.verdict}</p>
            </section>
          );
        })}
      </div>
      <div className="ml-bar">
        <Button size="sm" variant="primary" icon="play" onClick={() => setRun((r) => r + 1)}>
          Replay all three
        </Button>
      </div>
    </div>
  );
}
