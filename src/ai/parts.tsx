"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { Icon, type IconName } from "../lib/icons.tsx";
import { Button } from "../components/button.tsx";
import { Tooltip } from "../components/tooltip.tsx";
import { WorkMark } from "./work.tsx";
import type { AgentStep } from "./types.ts";

/* ---------- Disclosure ---------- */

/** The assistant's mark: a doorway cut from a printing block. Pass your own mark as children. Use it
 *  where people need to know who they are talking to, not beside every sentence. */
export function AiMark({ size = "md", className, label, children }: { size?: "sm" | "md" | "lg"; className?: string; label?: string; children?: ReactNode }) {
  return (
    <span className={cx("nv-ai-mark", className)} data-size={size} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {children ?? (
        <svg viewBox="0 0 32 32">
          <path className="nv-ai-mark__arch" d="M7.5 25V15.5a8.500 8.500 0 0 1 17 0V25z" />
          <path className="nv-ai-mark__door" d="M13 25v-9.200a3 3 0 0 1 6 0V25z" />
        </svg>
      )}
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
      <WorkMark />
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
        {streaming ? <WorkMark /> : <Icon name="check" />}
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

const LEVEL: Record<ConfidenceLevel, { label: string; icon: IconName }> = {
  high: { label: "Sure", icon: "check" },
  medium: { label: "Fairly sure", icon: "info" },
  low: { label: "Not sure", icon: "alert" },
};

/** How sure the AI is, in plain words, and why. A score or a meter looks exact when it isn't, so
 *  give the reason and a way to check. */
export function Confidence({
  level,
  label,
  reason,
  action,
  className,
}: {
  level: ConfidenceLevel;
  /** Your own words for the level. Defaults to “Sure”, “Fairly sure” or “Not sure”. */
  label?: string;
  /** Why, in a sentence: "Clause 14.1 can be read two ways." */
  reason?: ReactNode;
  /** A way to check or do it by hand, such as a button. */
  action?: ReactNode;
  className?: string;
}) {
  const l = LEVEL[level];
  return (
    <div className={cx("nv-confidence", className)} data-level={level}>
      <p className="nv-confidence__label">
        <Icon name={l.icon} />
        {label ?? l.label}
      </p>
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
        <h3 id={id}>{title}</h3>
        {state === "pending" && <span className="nv-approval__wait">Waiting for you</span>}
        {description && <p className="nv-approval__description">{description}</p>}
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
          <Button variant="primary" onClick={onApprove}>
            {approveLabel}
          </Button>
          {onEdit && <Button onClick={onEdit}>Edit first</Button>}
          <Button variant="ghost" onClick={onReject}>
            {rejectLabel}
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
  /** list: rows with a line between them. chips: small buttons in a row. grid: two columns. */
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
                <Icon name={s.icon} className="nv-prompts__icon" />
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
