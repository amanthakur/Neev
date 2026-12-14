"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { Icon, type IconName } from "../lib/icons.tsx";
import { Button } from "../components/button.tsx";
import { Tooltip } from "../components/tooltip.tsx";
import type { AgentStep } from "./types.ts";

/* ---------- Disclosure ---------- */

/** The AI mark: a spark on the AI gradient. Use it as the assistant's avatar and on AI features. */
export function AiMark({ size = "md", className, label }: { size?: "sm" | "md" | "lg"; className?: string; label?: string }) {
  return (
    <span className={cx("nv-ai-mark", className)} data-size={size} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <Icon name="spark" />
    </span>
  );
}

/** Says that something was made with AI, and that it can be wrong. Put it next to AI output. */
export function AiLabel({
  children = "AI",
  note = "Made with AI. It can make mistakes, so check anything important.",
  className,
}: {
  children?: ReactNode;
  /** The longer explanation, shown on hover and focus. */
  note?: string;
  className?: string;
}) {
  return (
    <Tooltip content={note}>
      <span className={cx("nv-ai-label", className)} tabIndex={0} aria-label={`${typeof children === "string" ? children : "AI"}. ${note}`}>
        <Icon name="spark" />
        {children}
      </span>
    </Tooltip>
  );
}

/* ---------- Working ---------- */

/** What the AI is doing right now. Say what is actually happening: "Reading 3 contracts", not
 *  "Processing". Screen readers hear it as a polite status. */
export function AiStatus({ children = "Thinking", className }: { children?: ReactNode; className?: string }) {
  return (
    <p className={cx("nv-ai-status", className)} role="status">
      <span className="nv-ai-status__orb" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/** The model's reasoning, folded away. Open while it streams, then it folds and says how long it took. */
export function Reasoning({ children, durationMs, streaming = false, className }: { children: string; durationMs?: number; streaming?: boolean; className?: string }) {
  const [open, setOpen] = useState<boolean | null>(null);
  const isOpen = open ?? streaming;
  const seconds = durationMs ? Math.max(1, Math.round(durationMs / 1000)) : undefined;
  const id = useId();
  return (
    <div className={cx("nv-reasoning", className)} data-open={isOpen || undefined}>
      <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(!isOpen)}>
        <Icon name="spark" />
        {streaming ? "Thinking" : seconds ? `Thought for ${seconds} second${seconds === 1 ? "" : "s"}` : "Reasoning"}
        <Icon name="chevron-down" className="nv-reasoning__chev" />
      </button>
      {isOpen && (
        <div id={id} className="nv-reasoning__body">
          {children}
        </div>
      )}
    </div>
  );
}

const STEP_ICON: Record<AgentStep["status"], IconName> = { running: "loader", done: "check", error: "alert" };

/** What an agent did, step by step: searching, reading, calling tools. Failed steps say why. */
export function AgentSteps({ steps, label = "Steps", className }: { steps: AgentStep[]; label?: string; className?: string }) {
  if (!steps.length) return null;
  return (
    <ol className={cx("nv-steps", className)} aria-label={label}>
      {steps.map((s) => (
        <li key={s.id} data-status={s.status}>
          <Icon name={STEP_ICON[s.status]} className={s.status === "running" ? "nv-spin" : undefined} />
          <span className="nv-steps__text">
            <span>{s.label}</span>
            {s.detail && <span className="nv-steps__detail">{s.detail}</span>}
          </span>
          <span className="nv-sr-only">{s.status === "running" ? ", in progress" : s.status === "done" ? ", done" : ", failed"}</span>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Trust ---------- */

export type ConfidenceLevel = "high" | "medium" | "low";

const LEVEL: Record<ConfidenceLevel, { bars: number; label: string; tone: string }> = {
  high: { bars: 3, label: "High confidence", tone: "success" },
  medium: { bars: 2, label: "Medium confidence", tone: "warning" },
  low: { bars: 1, label: "Low confidence", tone: "danger" },
};

/** How sure the AI is, in words and in a three-step meter. Low confidence comes with a reason and a
 *  manual path, so weak answers never pass as strong ones. */
export function Confidence({
  level,
  reason,
  action,
  className,
}: {
  level: ConfidenceLevel;
  /** Why, in a sentence: "Clause 14.1 can be read two ways." */
  reason?: ReactNode;
  /** A way to check or do it by hand, such as a button. */
  action?: ReactNode;
  className?: string;
}) {
  const l = LEVEL[level];
  return (
    <div className={cx("nv-confidence", className)} data-tone={l.tone}>
      <div className="nv-confidence__top">
        <span className="nv-confidence__meter" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <i key={n} data-on={n <= l.bars || undefined} />
          ))}
        </span>
        <span className="nv-confidence__label">{l.label}</span>
      </div>
      {reason && <p className="nv-confidence__reason">{reason}</p>}
      {action && <div className="nv-confidence__action">{action}</div>}
    </div>
  );
}

export type ApprovalState = "pending" | "approved" | "rejected";

export type ApprovalCardProps = Omit<ComponentProps<"section">, "title"> & {
  /** What the AI wants to do, as a verb: "Send 3 renewal reminders". */
  title: ReactNode;
  description?: ReactNode;
  /** The details to check: recipients, a draft, a list of changes. */
  children?: ReactNode;
  /** "irreversible" adds a warning that it cannot be undone. */
  risk?: "reversible" | "irreversible";
  state?: ApprovalState;
  onApprove?: () => void;
  onReject?: () => void;
  /** Lets people change the details before approving. */
  onEdit?: () => void;
  approveLabel?: string;
  rejectLabel?: string;
  /** Said after approval, like "Sent. You can undo for 30 days." */
  approvedMessage?: ReactNode;
  rejectedMessage?: ReactNode;
};

/** AI suggests, people decide. Anything that matters waits here for a person to approve, change or
 *  turn it down, and the card says clearly what happened next. */
export function ApprovalCard({
  title,
  description,
  children,
  risk = "reversible",
  state = "pending",
  onApprove,
  onReject,
  onEdit,
  approveLabel = "Approve",
  rejectLabel = "Not now",
  approvedMessage = "Approved.",
  rejectedMessage = "Nothing was changed.",
  className,
  ...props
}: ApprovalCardProps) {
  const id = useId();
  return (
    <section className={cx("nv-approval", className)} data-state={state} aria-labelledby={id} {...props}>
      <div className="nv-approval__head">
        <AiMark size="sm" />
        <div className="nv-approval__titles">
          <p className="nv-approval__eyebrow">Needs your approval</p>
          <h3 id={id}>{title}</h3>
          {description && <p className="nv-approval__description">{description}</p>}
        </div>
      </div>
      {children && <div className="nv-approval__body">{children}</div>}
      {risk === "irreversible" && state === "pending" && (
        <p className="nv-approval__risk">
          <Icon name="alert" />
          This can’t be undone after you approve it.
        </p>
      )}
      {state === "pending" ? (
        <div className="nv-approval__actions">
          <Button variant="ghost" onClick={onReject}>
            {rejectLabel}
          </Button>
          {onEdit && (
            <Button icon="pen" onClick={onEdit}>
              Edit
            </Button>
          )}
          <Button variant="primary" onClick={onApprove}>
            {approveLabel}
          </Button>
        </div>
      ) : (
        <p className="nv-approval__result" role="status">
          <Icon name={state === "approved" ? "check-circle" : "close"} />
          {state === "approved" ? approvedMessage : rejectedMessage}
        </p>
      )}
    </section>
  );
}

/* ---------- Prompting ---------- */

export type PromptSuggestion = {
  /** The text sent when picked. */
  prompt: string;
  /** Shorter text to show, if different. */
  label?: string;
  icon?: IconName;
};

/** Suggested prompts, so nobody has to guess what to type, and the limits stated plainly. */
export function PromptSuggestions({
  suggestions,
  onPick,
  limits,
  layout = "list",
  label = "Suggestions",
  className,
}: {
  suggestions: PromptSuggestion[];
  onPick: (prompt: string) => void;
  /** Things the assistant will not do, shown after the suggestions: "Can’t give legal advice". */
  limits?: string[];
  /** list: full-width rows. chips: small pills in a row. grid: cards. */
  layout?: "list" | "chips" | "grid";
  label?: string;
  className?: string;
}) {
  return (
    <div className={cx("nv-prompts", className)} data-layout={layout}>
      <ul aria-label={label}>
        {suggestions.map((s) => (
          <li key={s.prompt}>
            <button type="button" onClick={() => onPick(s.prompt)}>
              {s.icon && layout !== "chips" && (
                <span className="nv-prompts__icon" aria-hidden="true">
                  <Icon name={s.icon} />
                </span>
              )}
              <span className="nv-prompts__text">{s.label ?? s.prompt}</span>
              {layout === "list" && <Icon name="arrow-right" className="nv-prompts__go" />}
            </button>
          </li>
        ))}
      </ul>
      {limits && limits.length > 0 && (
        <ul className="nv-prompts__limits" aria-label="What it can’t do">
          {limits.map((l) => (
            <li key={l}>
              <Icon name="info" />
              {l}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
