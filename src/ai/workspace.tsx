"use client";

import { useId, useMemo, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { label as labelOf, useLabels } from "../lib/labels.tsx";
import { Icon } from "../lib/icons.tsx";
import { Button } from "../components/button.tsx";
import { StepMark, WorkIndicator, WorkMark } from "./work.tsx";
import { diffWords } from "./diff.ts";

/* ---------- Writing in place ---------- */

export type WritingInPlaceProps = Omit<ComponentProps<"div">, "children"> & {
  /** The text so far. */
  text: string;
  /** True while more is coming. */
  writing: boolean;
  /** Faint lines that hold the space for what is still to come. */
  lines?: number;
  /** What is being written: “Writing the description”. */
  label?: ReactNode;
  onStop?: () => void;
};

const WIDTHS = ["94%", "88%", "97%", "62%"];

/** Text that arrives where it will live, with the space it needs already held open, so the page
 *  does not jump. Screen readers hear that it started, and can read the text when it is done. */
export function WritingInPlace({ text, writing, lines = 2, label: labelProp, onStop, className, ...props }: WritingInPlaceProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Writing") : labelProp;
  return (
    <div className={cx("nv-writing", className)} aria-busy={writing || undefined} {...props}>
      <p className="nv-writing__text">
        {text}
        {writing && <span className="nv-writing__caret" aria-hidden="true" />}
      </p>
      {writing && lines > 0 && (
        <div className="nv-writing__lines" aria-hidden="true">
          {Array.from({ length: lines }, (_, i) => (
            <span key={i} style={{ width: i === lines - 1 ? WIDTHS[3] : WIDTHS[i % 3] }} />
          ))}
        </div>
      )}
      {writing && (
        <div className="nv-writing__foot">
          <WorkIndicator>{label}</WorkIndicator>
          {onStop && (
            <Button size="sm" onClick={onStop}>
              {tr("Stop")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Document canvas ---------- */

export type DocumentCanvasProps = Omit<ComponentProps<"section">, "title"> & {
  title: string;
  /** Beside the title: “Version 3”, “Saved”. */
  meta?: ReactNode;
  /** Buttons at the right: Share, Send. */
  actions?: ReactNode;
  /** Shows a close button, for small screens where the canvas covers the chat. */
  onClose?: () => void;
  closeLabel?: string;
  /** What the AI is changing in it right now. */
  working?: ReactNode;
};

/** The document a chat is working on, kept beside the conversation. The chat explains; the canvas
 *  holds the result, so nobody scrolls back through messages to find the latest version. */
export function DocumentCanvas({ title, meta, actions, onClose, closeLabel: closeLabelProp, working, className, children, ...props }: DocumentCanvasProps) {
  const tr = useLabels();
  const closeLabel = closeLabelProp === undefined ? tr("Back to chat") : closeLabelProp;
  return (
    <section className={cx("nv-canvas", className)} aria-label={title} {...props}>
      <header className="nv-canvas__bar">
        {onClose && <Button variant="ghost" size="icon-sm" icon="chevron-left" aria-label={closeLabel} onClick={onClose} />}
        <strong className="nv-canvas__title">{title}</strong>
        {meta && <span className="nv-canvas__meta">{meta}</span>}
        {actions && <div className="nv-canvas__actions">{actions}</div>}
      </header>
      {working && (
        <div className="nv-canvas__working">
          <WorkMark />
          <span role="status">{working}</span>
        </div>
      )}
      <div className="nv-canvas__scroll" tabIndex={0} role="region" aria-label={tr("{title}, document", { title })}>
        <article className="nv-canvas__page">{children}</article>
      </div>
    </section>
  );
}

/* ---------- Change review ---------- */

export type ChangeState = "pending" | "kept" | "undone";

export type ChangeReviewProps = Omit<ComponentProps<"div">, "children"> & {
  before: string;
  after: string;
  state?: ChangeState;
  onKeep?: () => void;
  onUndo?: () => void;
  /** Who made the change. */
  by?: string;
  /** Why, in a few words: “Warmer opening”. */
  reason?: ReactNode;
};

/** One edit to a piece of text, shown word by word inside the text itself. People keep it or undo
 *  it, and can change their mind after. */
export function ChangeReview({ before, after, state = "pending", onKeep, onUndo, by: byProp, reason, className, ...props }: ChangeReviewProps) {
  const tr = useLabels();
  const by = byProp === undefined ? tr("AI") : byProp;
  const parts = useMemo(() => diffWords(before, after), [before, after]);
  return (
    <div className={cx("nv-review", className)} data-state={state} {...props}>
      <p className="nv-review__text">
        {state === "kept"
          ? after
          : state === "undone"
            ? before
            : parts.map((p, i) =>
                p.type === "same" ? (
                  <span key={i}>{p.text}</span>
                ) : p.type === "add" ? (
                  <ins key={i}>
                    <span className="nv-sr-only">{tr("Added:")} </span>
                    {p.text}
                  </ins>
                ) : (
                  <del key={i}>
                    <span className="nv-sr-only">{tr("Removed:")} </span>
                    {p.text}
                  </del>
                ),
              )}
      </p>
      <div className="nv-review__bar">
        <span role="status">{state === "pending" ? (reason ? <>{reason}{tr(", by")} {by}</> : tr("Changed by {by}", { by })) : state === "kept" ? tr("Change kept") : tr("Change undone")}</span>
        <div>
          {state !== "undone" && (
            <Button size="sm" variant="ghost" onClick={onUndo}>
              {tr("Undo")}
            </Button>
          )}
          {state !== "kept" && (
            <Button size="sm" onClick={onKeep}>
              {state === "undone" ? tr("Use it again") : tr("Keep")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Run history ---------- */

export type RunEvent = {
  id: string;
  /** What was done, starting with a verb: “Compared supplier prices”. */
  title: string;
  /** What came of it: “Bagru is 8% cheaper than last month”. */
  detail?: ReactNode;
  /** When, ready to show: “02:14”. */
  time?: string;
  status: "done" | "running" | "waiting" | "failed";
  /** Something to open: the draft, the report. */
  action?: ReactNode;
};

const RUN_TEXT = { done: labelOf("Done"), running: labelOf("In progress"), waiting: labelOf("Waiting for you"), failed: labelOf("Failed") };

/** What an agent did while nobody was watching, in order, with what came of each step. Put the
 *  decision it is waiting for in `children`, right under the step that needs it. */
export function RunHistory({ events, label: labelProp, className, children, ...props }: ComponentProps<"div"> & { events: RunEvent[]; label?: string }) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("What the agent did") : labelProp;
  return (
    <div className={cx("nv-run", className)} {...props}>
      <ol aria-label={label}>
        {events.map((e) => (
          <li key={e.id} data-status={e.status}>
            <StepMark status={e.status === "failed" ? "error" : e.status} />
            <div className="nv-run__text">
              <p className="nv-run__title">
                {e.title}
                <span className="nv-sr-only">, {tr(RUN_TEXT[e.status]).toLowerCase()}</span>
              </p>
              {e.detail && <p className="nv-run__detail">{e.detail}</p>}
              {e.action && <div className="nv-run__action">{e.action}</div>}
            </div>
            {e.time && <time>{e.time}</time>}
          </li>
        ))}
      </ol>
      {children && <div className="nv-run__decision">{children}</div>}
    </div>
  );
}

/* ---------- Needs you ---------- */

export type NeedsYouItem = {
  id: string;
  /** The decision, as a verb: “Approve the reorder to Bagru”. */
  title: string;
  detail?: ReactNode;
  /** Opens it. Pass a function or a link. */
  onSelect?: () => void;
  href?: string;
};

/** The few things waiting for a person. Start an assistant with this instead of a blank box: people
 *  see what is ready before they have to think of a question. */
export function NeedsYou({ items, label: labelProp, empty: emptyProp, className }: { items: NeedsYouItem[]; label?: string; empty?: ReactNode; className?: string }) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Needs you") : labelProp;
  const empty = emptyProp === undefined ? tr("Nothing is waiting for you.") : emptyProp;
  const id = useId();
  if (!items.length) return <p className={cx("nv-needs__empty", className)}>{empty}</p>;
  return (
    <ul className={cx("nv-needs", className)} aria-label={label}>
      {items.map((i) => {
        const inner = (
          <>
            <span className="nv-needs__text">
              <strong>{i.title}</strong>
              {i.detail && <span id={`${id}-${i.id}`}>{i.detail}</span>}
            </span>
            <Icon name="chevron-right" />
          </>
        );
        const described = i.detail ? `${id}-${i.id}` : undefined;
        return (
          <li key={i.id}>
            {i.href ? (
              <a className="nv-needs__item" href={i.href} aria-describedby={described}>
                {inner}
              </a>
            ) : (
              <button type="button" className="nv-needs__item" onClick={i.onSelect} aria-describedby={described}>
                {inner}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
