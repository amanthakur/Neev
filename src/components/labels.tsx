"use client";

import { Children, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { formatDate, todayISO, type ISODate } from "../lib/dates.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";

export type LabelTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger";

/* ---------- Lozenge ---------- */

export type LozengeProps = ComponentProps<"span"> & {
  /** The state it shows: success for done, info for in progress, accent for new, warning for
   *  needs a look, danger for failed or removed. */
  tone?: LabelTone;
  /** A filled version, for the one status that matters most on a screen. */
  bold?: boolean;
  /** Long text is cut with an ellipsis past this width. */
  maxWidth?: string;
};

/** A compact status, like “In progress” or “Shipped”. One or two words, in sentence case. For
 *  counts use Badge; for categories people add and remove, use Tag. */
export function Lozenge({ tone = "neutral", bold, maxWidth = "12rem", className, style, children, ...props }: LozengeProps) {
  return (
    <span className={cx("nv-lozenge", className)} data-tone={tone} data-bold={bold ? "" : undefined} style={{ maxWidth, ...style }} {...props}>
      <span className="nv-lozenge__text">{children}</span>
    </span>
  );
}

/* ---------- Tag ---------- */

export type TagProps = {
  children: ReactNode;
  tone?: LabelTone;
  icon?: IconSource;
  /** Makes the tag a link to everything with that tag. */
  href?: string;
  /** Shows a remove button. Its label is “Remove {text}”. */
  onRemove?: () => void;
  /** The text for the remove button's label, when children aren't plain text. */
  removeLabel?: string;
  className?: string;
};

/** A label people can add, remove or follow, like a product category or a customer group. */
export function Tag({ children, tone = "neutral", icon, href, onRemove, removeLabel, className }: TagProps) {
  const text = (
    <>
      {icon && <Icon name={icon} />}
      <span className="nv-tag__text">{children}</span>
    </>
  );
  return (
    <span className={cx("nv-tag", className)} data-tone={tone} data-removable={onRemove ? "" : undefined}>
      {href ? (
        <a className="nv-tag__link" href={href}>
          {text}
        </a>
      ) : (
        text
      )}
      {onRemove && (
        <button type="button" className="nv-tag__remove" aria-label={`Remove ${removeLabel ?? (typeof children === "string" ? children : "tag")}`} onClick={onRemove}>
          <Icon name="close" />
        </button>
      )}
    </span>
  );
}

/** A row of tags that wraps. Each tag becomes a list item, so screen readers say how many. */
export function TagGroup({ children, label, align = "start", className }: { children: ReactNode; label: string; align?: "start" | "end"; className?: string }) {
  // Flattens lists made with map, so every tag gets an item of its own.
  const items = Children.toArray(children);
  return (
    <ul className={cx("nv-tag-group", className)} aria-label={label} data-align={align}>
      {items.map((c, i) => (
        <li key={i}>{c}</li>
      ))}
    </ul>
  );
}

/* ---------- DateLabel ---------- */

const noSubscribe = () => () => {};

export type DateLabelProps = {
  /** "2026-12-18". */
  value: ISODate;
  /** For due dates: past dates turn red and say “overdue”, today turns amber. */
  due?: boolean;
  /** Set the colour yourself instead. */
  tone?: LabelTone;
  locale?: string;
  format?: Intl.DateTimeFormatOptions;
  className?: string;
};

/** A date as a compact label, like a due date on a task. Due dates change colour as they pass. */
export function DateLabel({ value, due, tone, locale, format = { day: "numeric", month: "short" }, className }: DateLabelProps) {
  const tr = useLabels();
  const today = useSyncExternalStore(noSubscribe, todayISO, () => null);
  const state = due && today ? (value < today ? "overdue" : value === today ? "today" : undefined) : undefined;
  const t = tone ?? (state === "overdue" ? "danger" : state === "today" ? "warning" : "neutral");
  return (
    <time className={cx("nv-date-label", className)} dateTime={value} data-tone={t}>
      <Icon name="calendar" />
      {formatDate(value, locale, format)}
      {state && <span className="nv-sr-only">, {state === "overdue" ? "overdue" : tr("due today")}</span>}
    </time>
  );
}
