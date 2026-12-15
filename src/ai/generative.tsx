"use client";

import { type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { Icon, type IconName } from "../lib/icons.tsx";
import { Button } from "../components/button.tsx";
import { AiLabel } from "./parts.tsx";

/* ---------- GeneratingBorder ---------- */

export type GeneratingBorderProps = {
  /** True while AI is writing into what's inside. The border turns; at rest it is a plain hairline. */
  active: boolean;
  children: ReactNode;
  radius?: "sm" | "md" | "lg" | "xl";
  /** Says what is happening, for screen readers. Pair it with an AiStatus people can see. */
  label?: string;
  className?: string;
};

/** A border that turns in the AI colours while AI writes into a field, a card or a document, and
 *  settles into a hairline when it stops. It shows where the AI is working, so people know what
 *  will change. Only one at a time on a screen. */
export function GeneratingBorder({ active, children, radius = "lg", label = "AI is writing", className }: GeneratingBorderProps) {
  return (
    <div className={cx("nv-ai-border", className)} data-active={active ? "" : undefined} data-radius={radius} aria-busy={active || undefined}>
      <div className="nv-ai-border__inner">{children}</div>
      {active && <span className="nv-sr-only">{label}</span>}
    </div>
  );
}

/* ---------- AiButton ---------- */

export type AiButtonProps = ComponentProps<"button"> & {
  /** Subtle sits among other buttons; bold is the one AI entry point on a screen. */
  appearance?: "subtle" | "bold";
  size?: "sm" | "md";
  /** Shows that the AI is working; the button is disabled meanwhile. */
  working?: boolean;
  icon?: IconName;
};

/** A button that starts something AI does: “Summarise”, “Draft reply”, “Ask Loom”. Its gradient
 *  mark says AI before people read the words. Name the result, not the technology. */
export function AiButton({ appearance = "subtle", size = "md", working, icon = "spark", className, children, disabled, type = "button", ...props }: AiButtonProps) {
  return (
    <button
      type={type}
      className={cx("nv-ai-button", className)}
      data-appearance={appearance}
      data-size={size}
      data-working={working ? "" : undefined}
      disabled={disabled || working}
      aria-busy={working || undefined}
      {...props}
    >
      <span className="nv-ai-button__mark" aria-hidden="true">
        <Icon name={icon} />
      </span>
      {children}
    </button>
  );
}

/* ---------- AiSkillTag ---------- */

export type AiSkillTagProps = {
  /** What the AI used or can use, like “Search orders” or “Read invoices”. */
  children: ReactNode;
  icon?: IconName;
  /** Lets people turn the skill off for this request. */
  onRemove?: () => void;
  className?: string;
};

/** Names a skill or tool the AI used or will use, so people can see how it reached an answer and
 *  turn a skill off. Show them by the prompt box, or on a reply. */
export function AiSkillTag({ children, icon = "zap", onRemove, className }: AiSkillTagProps) {
  return (
    <span className={cx("nv-ai-skill", className)}>
      <Icon name={icon} />
      <span className="nv-ai-skill__text">{children}</span>
      {onRemove && (
        <button type="button" className="nv-ai-skill__remove" aria-label={`Turn off ${typeof children === "string" ? children : "skill"}`} onClick={onRemove}>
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
  /** While a new version is coming. */
  working?: boolean;
  className?: string;
};

/** An AI suggestion people review before it changes anything: accept it, edit it, ask for another,
 *  or discard it. Nothing changes until they choose. */
export function AiSuggestion({ title, children, original, onAccept, onDiscard, onRetry, onEdit, acceptLabel = "Use this", working, className }: AiSuggestionProps) {
  return (
    <section className={cx("nv-ai-suggestion", className)} aria-label={typeof title === "string" ? title : "AI suggestion"} aria-busy={working || undefined}>
      <GeneratingBorder active={!!working} radius="lg">
        <div className="nv-ai-suggestion__box">
          <header className="nv-ai-suggestion__head">
            <AiLabel />
            <span className="nv-ai-suggestion__title">{title}</span>
          </header>
          {original && (
            <div className="nv-ai-suggestion__original">
              <span className="nv-sr-only">Replaces: </span>
              <del>{original}</del>
            </div>
          )}
          <div className="nv-ai-suggestion__body">{children}</div>
          <div className="nv-ai-suggestion__actions">
            <Button size="sm" variant="primary" icon="check" onClick={onAccept} disabled={working}>
              {acceptLabel}
            </Button>
            {onEdit && (
              <Button size="sm" icon="pen" onClick={onEdit} disabled={working}>
                Edit
              </Button>
            )}
            {onRetry && (
              <Button size="sm" variant="ghost" icon="refresh" onClick={onRetry} disabled={working}>
                Try another
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={onDiscard}>
              Discard
            </Button>
          </div>
        </div>
      </GeneratingBorder>
    </section>
  );
}
