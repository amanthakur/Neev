"use client";

import { type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { Button } from "../components/button.tsx";
import { WorkMark } from "./work.tsx";

/* ---------- GeneratingBorder ---------- */

export type GeneratingBorderProps = {
  /** True while AI is writing into what's inside. */
  active: boolean;
  children: ReactNode;
  radius?: "sm" | "md" | "lg" | "xl";
  /** Says what is happening, on a small tag at the edge. */
  label?: string;
  className?: string;
};

/** Marks the field, card or document that AI is writing into. A small tag on its edge says so, and
 *  goes away when it stops. For text that arrives as people watch, use WritingInPlace. */
export function GeneratingBorder({ active, children, radius = "lg", label: labelProp, className }: GeneratingBorderProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("AI is writing") : labelProp;
  return (
    <div className={cx("nv-ai-border", className)} data-active={active ? "" : undefined} data-radius={radius} aria-busy={active || undefined}>
      {children}
      {active && (
        <span className="nv-ai-border__tag" role="status">
          <WorkMark />
          <span>{label}</span>
        </span>
      )}
    </div>
  );
}

/* ---------- AiButton ---------- */

export type AiButtonProps = ComponentProps<"button"> & {
  /** Subtle sits among other buttons; bold is the one AI entry point on a screen. */
  appearance?: "subtle" | "bold";
  size?: "sm" | "md";
  /** Shows that the AI is working; presses do nothing meanwhile. */
  working?: boolean;
  icon?: IconSource;
};

/** A button that starts something AI does: “Summarise notes”, “Draft a reply”. It looks like any
 *  other button, because the words say what people get. While it works, the arch moves. */
export function AiButton({ appearance = "subtle", size = "md", working, icon, className, children, onClick, ...props }: AiButtonProps) {
  return (
    <Button
      {...props}
      className={cx("nv-ai-button", className)}
      variant={appearance === "bold" ? "primary" : "secondary"}
      size={size}
      icon={working ? undefined : icon}
      // It keeps the keyboard focus while the AI works, and only stops listening.
      aria-disabled={working || undefined}
      aria-busy={working || undefined}
      onClick={(e) => (working ? e.preventDefault() : onClick?.(e))}
    >
      {working && <WorkMark />}
      {children}
    </Button>
  );
}

/* ---------- AiSkillTag ---------- */

export type AiSkillTagProps = {
  /** What the AI used or can use, like “Search orders” or “Read invoices”. */
  children: ReactNode;
  icon?: IconSource;
  /** Lets people turn the skill off for this request. */
  onRemove?: () => void;
  className?: string;
};

/** Names a skill or tool the AI used or will use, so people can see how it reached an answer and
 *  turn a skill off. Show them by the prompt box, or on a reply. */
export function AiSkillTag({ children, icon, onRemove, className }: AiSkillTagProps) {
  const tr = useLabels();
  return (
    <span className={cx("nv-ai-skill", className)}>
      {icon && <Icon name={icon} />}
      <span className="nv-ai-skill__text">{children}</span>
      {onRemove && (
        <button type="button" className="nv-ai-skill__remove" aria-label={tr("Turn off {skill}", { skill: typeof children === "string" ? children : "skill" })} onClick={onRemove}>
          <Icon name="close" />
        </button>
      )}
    </span>
  );
}

/* ---------- AiSuggestion ---------- */

export type AiSuggestionProps = {
  /** What it is, like “Suggested reply” or “Shorter description”. */
  title: ReactNode;
  /** The suggested text or content. */
  children: ReactNode;
  /** What it would replace, shown struck through so people can compare. */
  original?: ReactNode;
  onAccept: () => void;
  onDiscard: () => void;
  /** Asks for another version. */
  onRetry?: () => void;
  /** Opens the suggestion for editing before accepting. */
  onEdit?: () => void;
  acceptLabel?: string;
  discardLabel?: string;
  /** While a new version is coming. */
  working?: boolean;
  className?: string;
};

/** An AI suggestion people review before it changes anything: accept it, edit it, ask for another,
 *  or discard it. Nothing changes until they choose. */
export function AiSuggestion({ title, children, original, onAccept, onDiscard, onRetry, onEdit, acceptLabel: acceptLabelProp, discardLabel: discardLabelProp, working, className }: AiSuggestionProps) {
  const tr = useLabels();
  const acceptLabel = acceptLabelProp === undefined ? tr("Use this") : acceptLabelProp;
  const discardLabel = discardLabelProp === undefined ? tr("Discard") : discardLabelProp;
  // While the AI writes, the buttons stay in reach of the keyboard but do nothing.
  const idle = (act?: () => void) => () => {
    if (!working) act?.();
  };
  return (
    <section className={cx("nv-ai-suggestion", className)} aria-label={typeof title === "string" ? title : tr("AI suggestion")} aria-busy={working || undefined}>
      <GeneratingBorder active={!!working} radius="lg">
        <div className="nv-ai-suggestion__box">
          <header className="nv-ai-suggestion__head">
            <span className="nv-ai-suggestion__title">{title}</span>
            <span className="nv-ai-suggestion__by">{tr("Written by AI")}</span>
          </header>
          {original && (
            <div className="nv-ai-suggestion__original">
              <span className="nv-sr-only">{tr("Replaces:")} </span>
              <del>{original}</del>
            </div>
          )}
          <div className="nv-ai-suggestion__body">{children}</div>
          <div className="nv-ai-suggestion__actions">
            <Button size="sm" variant="primary" onClick={idle(onAccept)} aria-disabled={working || undefined}>
              {acceptLabel}
            </Button>
            {onEdit && (
              <Button size="sm" onClick={idle(onEdit)} aria-disabled={working || undefined}>
                {tr("Edit")}
              </Button>
            )}
            {onRetry && (
              <Button size="sm" variant="ghost" onClick={idle(onRetry)} aria-disabled={working || undefined}>
                {tr("Try another")}
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={onDiscard}>
              {discardLabel}
            </Button>
          </div>
        </div>
      </GeneratingBorder>
    </section>
  );
}
