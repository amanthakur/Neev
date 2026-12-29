"use client";

import { useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "../components/button.tsx";
import { Checkbox } from "../components/choice.tsx";
import { SearchField } from "../components/controls.tsx";
import { AvatarGroup } from "../components/images.tsx";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useIsoLayoutEffect } from "../lib/hooks.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { reducedMotion, useHeightMotion } from "../lib/motion.ts";

const GLIDE = "cubic-bezier(0.23, 1, 0.32, 1)";

/** Children with data-order-key glide to their new places when `order` changes. It measures inside
 *  the list, so scrolling the page never sets it off. */
function useOrderMotion<T extends HTMLElement>(order: string, skip?: string | null) {
  const ref = useRef<T>(null);
  const was = useRef(new Map<string, { x: number; y: number }>());
  useIsoLayoutEffect(() => {
    const next = new Map<string, { x: number; y: number }>();
    ref.current?.querySelectorAll<HTMLElement>(":scope > [data-order-key]").forEach((el) => {
      const key = el.dataset.orderKey!;
      const to = { x: el.offsetLeft, y: el.offsetTop };
      const from = was.current.get(key);
      next.set(key, to);
      if (!from || key === skip || reducedMotion() || typeof el.animate !== "function") return;
      if (from.x === to.x && from.y === to.y) return;
      el.animate([{ translate: `${from.x - to.x}px ${from.y - to.y}px` }, { translate: "0 0" }], { duration: 420, easing: GLIDE });
    });
    was.current = next;
  }, [order, skip]);
  return ref;
}

/* ---------- Card board ---------- */

export type BoardCard = {
  id: string;
  /** Names the card for the keyboard and screen readers: “Tasks”. */
  label: string;
  /** Takes the whole row. */
  wide?: boolean;
  content: ReactNode;
};

export type CardBoardProps = {
  cards: BoardCard[];
  /** Called with the ids in their new order. */
  onReorder: (ids: string[]) => void;
  /** Names the board: “Your home page”. */
  label: string;
  className?: string;
};

const moveTo = (ids: string[], id: string, to: number) => {
  const next = ids.filter((x) => x !== id);
  next.splice(to, 0, id);
  return next;
};

/** Cards people put in the order they like. A card lifts and tilts when it is dragged by its handle,
 *  and the others make room. From the keyboard: Space picks a card up, the arrow keys move it, Space
 *  puts it down and Escape puts it back. */
export function CardBoard({ cards, onReorder, label, className }: CardBoardProps) {
  const tr = useLabels();
  const howto = useId();
  const ids = cards.map((c) => c.id);
  const [held, setHeld] = useState<{ id: string; from: string[]; by: "pointer" | "keys" } | null>(null);
  const [said, setSaid] = useState("");
  const drag = useRef<{ el: HTMLElement; dx: number; dy: number; x: number; y: number; over: string | null } | null>(null);
  const latest = useRef(ids);
  const board = useOrderMotion<HTMLUListElement>(ids.join("|"), held?.by === "pointer" ? held.id : null);
  const nameOf = (id: string) => cards.find((c) => c.id === id)?.label ?? tr("Card");

  /* Keeps the card under the pointer, wherever the grid has put its place. */
  const follow = () => {
    const d = drag.current;
    const root = board.current;
    if (!d || !root) return;
    const r = root.getBoundingClientRect();
    d.el.style.translate = `${d.x - r.left - d.dx - d.el.offsetLeft}px ${d.y - r.top - d.dy - d.el.offsetTop}px`;
  };
  const key = ids.join("|");
  useIsoLayoutEffect(() => {
    latest.current = key.split("|");
    follow();
     
  }, [key]);

  const start = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    if (e.button !== 0) return;
    const el = e.currentTarget.closest<HTMLElement>("li")!;
    const r = board.current!.getBoundingClientRect();
    drag.current = { el, dx: e.clientX - r.left - el.offsetLeft, dy: e.clientY - r.top - el.offsetTop, x: e.clientX, y: e.clientY, over: null };
    setHeld({ id, from: latest.current, by: "pointer" });
    // On the window, not the handle: the card moves in the page, and a moved element loses its pointer.
    const onMove = (m: globalThis.PointerEvent) => {
      const d = drag.current;
      const root = board.current;
      if (!d || !root) return;
      d.x = m.clientX;
      d.y = m.clientY;
      follow();
      const b = root.getBoundingClientRect();
      const x = m.clientX - b.left;
      const y = m.clientY - b.top;
      const hit = [...root.children].find((c) => {
        const h = c as HTMLElement;
        return h !== d.el && x > h.offsetLeft && x < h.offsetLeft + h.offsetWidth && y > h.offsetTop && y < h.offsetTop + h.offsetHeight;
      }) as HTMLElement | undefined;
      const over = hit?.dataset.orderKey ?? null;
      // One swap for each card entered, so cards of different sizes don't trade places back and forth.
      if (over !== d.over) {
        d.over = over;
        if (over) onReorder(moveTo(latest.current, id, latest.current.indexOf(over)));
      }
    };
    const onEnd = (up: globalThis.PointerEvent | globalThis.KeyboardEvent) => {
      if (up instanceof KeyboardEvent_ && up.key !== "Escape") return;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      window.removeEventListener("keydown", onEnd);
      const d = drag.current;
      drag.current = null;
      if (d) {
        const from = d.el.style.translate;
        d.el.style.translate = "";
        if (from && !reducedMotion() && typeof d.el.animate === "function") d.el.animate([{ translate: from, zIndex: 2 }, { translate: "0px 0px", zIndex: 2 }], { duration: 480, easing: getComputedStyle(d.el).getPropertyValue("--nv-spring-soft") || GLIDE });
      }
      if (up instanceof KeyboardEvent_) onReorder(before);
      else setSaid(tr("{card} is now {position} of {count}.", { card: nameOf(id), position: latest.current.indexOf(id) + 1, count: latest.current.length }));
      setHeld(null);
    };
    const KeyboardEvent_ = window.KeyboardEvent;
    const before = latest.current;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    window.addEventListener("keydown", onEnd);
  };

  /* Moving a focused element can drop its focus, so it is given back. */
  const [refocus, setRefocus] = useState<{ id: string } | null>(null);
  useIsoLayoutEffect(() => {
    if (refocus) board.current?.querySelector<HTMLElement>(`:scope > [data-order-key="${CSS.escape(refocus.id)}"] > .nv-board__grip`)?.focus();
  }, [refocus]);
  const onKeyDown = (e: KeyboardEvent, id: string) => {
    const at = ids.indexOf(id);
    const holding = held?.by === "keys" && held.id === id;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setHeld(holding ? null : { id, from: ids, by: "keys" });
      setSaid(holding ? tr("Put down {card}, {position} of {count}.", { card: nameOf(id), position: at + 1, count: ids.length }) : tr("Picked up {card}, {position} of {count}.", { card: nameOf(id), position: at + 1, count: ids.length }));
    } else if (holding && /^Arrow/.test(e.key)) {
      e.preventDefault();
      const to = at + (e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 1);
      if (to < 0 || to >= ids.length) return;
      onReorder(moveTo(ids, id, to));
      setSaid(tr("{card} is now {position} of {count}.", { card: nameOf(id), position: to + 1, count: ids.length }));
      setRefocus({ id });
    } else if (holding && e.key === "Escape") {
      e.preventDefault();
      onReorder(held.from);
      setHeld(null);
      setSaid(tr("Cancelled. {card} is back where it was.", { card: nameOf(id) }));
      setRefocus({ id });
    }
  };

  return (
    <div className={cx("nv-board", className)} data-holding={held ? "" : undefined}>
      <p id={howto} className="nv-sr-only">
        {tr("Press Space to pick up a card, the arrow keys to move it, Space to put it down, or Escape to cancel.")}
      </p>
      <ul ref={board} aria-label={label} className="nv-board__cards">
        {cards.map((c) => (
          <li key={c.id} data-order-key={c.id} data-wide={c.wide || undefined} data-held={held?.id === c.id ? held.by : undefined} className="nv-board__card">
            {c.content}
            <button
              type="button"
              className="nv-board__grip"
              aria-label={tr("Move {label}", { label: c.label })}
              aria-describedby={howto}
              aria-pressed={held?.id === c.id}
              onPointerDown={(e) => start(e, c.id)}
              onKeyDown={(e) => onKeyDown(e, c.id)}
              onBlur={() => held?.by === "keys" && !refocus && setHeld(null)}
            >
              <Icon name="grip" />
            </button>
          </li>
        ))}
      </ul>
      <p className="nv-sr-only" aria-live="assertive">
        {said}
      </p>
    </div>
  );
}

/* ---------- Recent files ---------- */

export type RecentFile = { id: string; name: string; /** When it was last open: “2 hours ago”. */ when: string; icon?: IconSource; href?: string; onSelect?: () => void };

export type RecentFilesProps = { files: RecentFile[]; title?: string; headingLevel?: 2 | 3; className?: string };

/** The files somebody was in last, so they can carry on. */
export function RecentFiles({ files, title: titleProp, headingLevel = 2, className }: RecentFilesProps) {
  const tr = useLabels();
  const title = titleProp === undefined ? tr("Pick up where you left off") : titleProp;
  const H = `h${headingLevel}` as "h2";
  return (
    <section className={cx("nv-homecard", className)} aria-label={title}>
      <H className="nv-homecard__title">{title}</H>
      <ul className="nv-recent">
        {files.map((f) => {
          const inner = (
            <>
              <Icon name={f.icon ?? "doc"} />
              <span className="nv-recent__name">{f.name}</span>
              <span className="nv-recent__when">{f.when}</span>
            </>
          );
          return (
            <li key={f.id}>
              {f.href ? (
                <a className="nv-recent__file" href={f.href}>
                  {inner}
                </a>
              ) : (
                <button type="button" className="nv-recent__file" onClick={f.onSelect}>
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- Call card ---------- */

export type CallCardProps = {
  /** Who it was with, or what it was about. */
  name: string;
  /** When, and how long: “Today, 10:30, 24 min”. */
  when: string;
  people: { name: string; src?: string }[];
  title?: string;
  headingLevel?: 2 | 3;
  /** Asks for the summary. */
  onSummarise?: () => void;
  summarising?: boolean;
  /** Shown once it is ready. */
  summary?: ReactNode;
  className?: string;
};

/** The last call, one press away from its summary. The card opens to show it. */
export function CallCard({ name, when, people, title: titleProp, headingLevel = 2, onSummarise, summarising, summary, className }: CallCardProps) {
  const tr = useLabels();
  const title = titleProp === undefined ? tr("Your last call") : titleProp;
  const H = `h${headingLevel}` as "h2";
  const fold = useHeightMotion<HTMLDivElement>(!!summary);
  return (
    <section className={cx("nv-homecard", className)} aria-label={title}>
      <H className="nv-homecard__title">{title}</H>
      <div className="nv-call">
        <AvatarGroup people={people} max={3} label={tr("On the call")} />
        <p>
          <strong>{name}</strong>
          <span>{when}</span>
        </p>
      </div>
      <div ref={fold} className="nv-call__more" aria-live="polite">
        {summary ? (
          <div className="nv-call__summary">{summary}</div>
        ) : (
          onSummarise && (
            <Button size="sm" className="nv-homecard__pill" loading={summarising} onClick={onSummarise}>
              {summarising ? tr("Reading the call") : tr("Summarise the call")}
            </Button>
          )
        )}
      </div>
    </section>
  );
}

/* ---------- Suggested task ---------- */

export type SuggestedTaskProps = {
  /** What it would do: “Write to the two customers”. */
  task: string;
  /** Why it is suggested now: “Because 2 parcels are late”. Always say it. */
  reason: string;
  onStart: () => void;
  className?: string;
};

/** Something the AI could start on, with the reason it came up. */
export function SuggestedTask({ task, reason, onStart, className }: SuggestedTaskProps) {
  return (
    <button type="button" className={cx("nv-homecard", "nv-suggest", className)} onClick={onStart}>
      <span className="nv-suggest__reason">{reason}</span>
      <strong>{task}</strong>
      <Icon name="arrow-right" />
    </button>
  );
}

/* ---------- Task panel ---------- */

export type PanelTask = {
  id: string;
  title: string;
  /** Who is on it. */
  who?: string;
  /** In words: “Today”. */
  due?: string;
  /** Today or late: the date stands out. */
  urgent?: boolean;
  done?: boolean;
};

export type TaskPanelProps = {
  tasks: PanelTask[];
  onDoneChange: (id: string, done: boolean) => void;
  title?: string;
  headingLevel?: 2 | 3;
  /** Asks the AI to put them in order. */
  onArrange?: () => void;
  arranging?: boolean;
  /** How they were put in order, shown after. */
  arranged?: ReactNode;
  onUndoArrange?: () => void;
  /** Show this many, with a button for the rest. */
  limit?: number;
  className?: string;
};

/** A list of tasks to search and tick off, that the AI can put in order. It says how it chose, and
 *  one press puts the old order back. */
export function TaskPanel({ tasks, onDoneChange, title: titleProp, headingLevel = 2, onArrange, arranging, arranged, onUndoArrange, limit, className }: TaskPanelProps) {
  const tr = useLabels();
  const title = titleProp === undefined ? tr("Tasks") : titleProp;
  const H = `h${headingLevel}` as "h2";
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [all, setAll] = useState(false);
  const root = useRef<HTMLElement>(null);
  const q = query.trim().toLowerCase();
  const found = useMemo(() => tasks.filter((t) => `${t.title} ${t.who ?? ""} ${t.due ?? ""}`.toLowerCase().includes(q)), [tasks, q]);
  const cut = limit !== undefined && !all && !q && found.length > limit;
  const shown = cut ? found.slice(0, limit) : found;
  const list = useOrderMotion<HTMLUListElement>(shown.map((t) => t.id).join("|"));
  const open = tasks.filter((t) => !t.done).length;
  const fold = useHeightMotion<HTMLDivElement>(!!arranged);
  const focusIn = (what: string) => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(what)?.focus());
  const closeSearch = () => {
    setSearching(false);
    setQuery("");
  };
  return (
    <section ref={root} className={cx("nv-homecard", "nv-taskpanel", className)} aria-label={title}>
      <header>
        <H className="nv-homecard__title">
          {title} <span className="nv-taskpanel__count">{open}</span>
          <span className="nv-sr-only"> {tr("to do")}</span>
        </H>
        <div className="nv-taskpanel__tools">
          {searching ? (
            // Escape, or leaving it empty, puts the button back.
            <div
              className="nv-taskpanel__search"
              onKeyDown={(e) => {
                if (e.key !== "Escape") return;
                e.stopPropagation();
                closeSearch();
                focusIn(".nv-taskpanel__find");
              }}
              onBlur={(e) => !query && !e.currentTarget.contains(e.relatedTarget) && closeSearch()}
            >
              <SearchField size="sm" label={tr("Search {title}", { title: title.toLowerCase() })} placeholder={tr("Name, person or day")} value={query} onChange={setQuery} />
            </div>
          ) : (
            <Button size="sm" icon="search" className="nv-homecard__pill nv-taskpanel__find" onClick={() => (setSearching(true), focusIn(".nv-taskpanel__search input"))}>
              {tr("Search")}
            </Button>
          )}
          {onArrange && (
            <Button size="sm" className="nv-homecard__pill" loading={arranging} onClick={onArrange}>
              {arranging ? tr("Putting in order") : tr("Put in order for me")}
            </Button>
          )}
        </div>
      </header>
      <div ref={fold} aria-live="polite">
        {arranged && (
          <p className="nv-taskpanel__why">
            <span>{arranged}</span>
            {onUndoArrange && (
              <Button size="xs" variant="ghost" icon="undo" onClick={onUndoArrange}>
                {tr("Undo")}
              </Button>
            )}
          </p>
        )}
      </div>
      {shown.length ? (
        <ul ref={list} className="nv-taskpanel__list">
          {shown.map((t, i) => (
            <li key={t.id} data-order-key={t.id} data-done={t.done || undefined} style={{ "--i": i } as CSSProperties}>
              <Checkbox label={<span className="nv-taskpanel__title">{t.title}</span>} checked={!!t.done} onChange={(e) => onDoneChange(t.id, e.target.checked)} />
              {t.who && <span className="nv-taskpanel__who">{t.who}</span>}
              {t.due && (
                <span className="nv-taskpanel__due" data-urgent={(t.urgent && !t.done) || undefined}>
                  {t.due}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="nv-taskpanel__none">{q ? tr("No task matches “{query}”.", { query: query.trim() }) : tr("Nothing to do.")}</p>
      )}
      {limit !== undefined && !q && found.length > limit && (
        <button type="button" className="nv-taskpanel__all" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? tr("Show fewer") : tr("Show all {count}", { count: found.length })}
        </button>
      )}
    </section>
  );
}
