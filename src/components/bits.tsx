"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { label, useLabels, type LabelText } from "../lib/labels.tsx";
import { useIsoLayoutEffect } from "../lib/hooks.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { Button, type ButtonSize } from "./button.tsx";
import { Dialog, DialogContent, DialogFooter } from "./dialog.tsx";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu.tsx";

/* ---------- Counter label ---------- */

export type CounterLabelProps = {
  count: number;
  /** Above this, shows "99+". */
  max?: number;
  /** accent for the count people should act on, like unread. */
  tone?: "neutral" | "accent";
  /** What the number counts, said after it: "open issues" reads as "12 open issues". */
  label?: string;
  /** Hide the counter when the count is 0. */
  hideZero?: boolean;
  className?: string;
};

/** A small count next to a tab, a nav item or a button. */
export function CounterLabel({ count, max = 99, tone = "neutral", label, hideZero, className }: CounterLabelProps) {
  const tr = useLabels();
  if (hideZero && count === 0) return null;
  const shown = count > max ? `${max}+` : count.toLocaleString();
  return (
    <span className={cx("nv-counter", className)} data-tone={tone}>
      <span aria-hidden={label ? true : undefined}>{shown}</span>
      {label && <span className="nv-sr-only">{`${count > max ? tr("More than {max}", { max }) : count.toLocaleString()} ${label}`}</span>}
    </span>
  );
}

/* ---------- Keybinding hint ---------- */

const NAMES: Record<string, [mac: string, other: string, spoken: LabelText]> = {
  mod: ["⌘", "Ctrl", label("Command")],
  meta: ["⌘", "Win", label("Command")],
  ctrl: ["⌃", "Ctrl", label("Control")],
  control: ["⌃", "Ctrl", label("Control")],
  alt: ["⌥", "Alt", label("Option")],
  option: ["⌥", "Alt", label("Option")],
  shift: ["⇧", "Shift", label("Shift")],
  enter: ["↵", "Enter", label("Enter")],
  escape: ["Esc", "Esc", label("Escape")],
  esc: ["Esc", "Esc", label("Escape")],
  backspace: ["⌫", "Backspace", label("Backspace")],
  tab: ["⇥", "Tab", label("Tab")],
  up: ["↑", "↑", label("Up")],
  down: ["↓", "↓", label("Down")],
  left: ["←", "←", label("Left")],
  right: ["→", "→", label("Right")],
  space: ["Space", "Space", label("Space")],
};

function useIsMac() {
  const [mac, setMac] = useState(false);
  useIsoLayoutEffect(() => {
     
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  }, []);
  return mac;
}

export type KeybindingHintProps = {
  /** Keys joined with +, like "Mod+K" or "Shift+Enter". Mod is ⌘ on Apple devices and Ctrl elsewhere.
   *  Separate a sequence with a space: "G I". */
  keys: string;
  size?: "sm" | "md";
  className?: string;
};

/** Shows a keyboard shortcut. Say it in words too where people need it; this is a hint. */
export function KeybindingHint({ keys, size = "md", className }: KeybindingHintProps) {
  const tr = useLabels();
  const mac = useIsMac();
  const chords = keys.trim().split(/\s+/).map((c) => c.split("+").filter(Boolean));
  const spoken = chords.map((c) => c.map((k) => NAMES[k.toLowerCase()] ? tr(NAMES[k.toLowerCase()][2]) : k.toUpperCase()).join(" ")).join(tr(", then "));
  return (
    <kbd className={cx("nv-kbd-hint", className)} data-size={size}>
      <span className="nv-sr-only">{spoken}</span>
      {chords.map((c, i) => (
        <span key={i} className="nv-kbd-hint__chord" aria-hidden="true">
          {c.map((k, j) => {
            const name = NAMES[k.toLowerCase()];
            return <kbd key={j}>{name ? name[mac ? 0 : 1] : k.length === 1 ? k.toUpperCase() : k}</kbd>;
          })}
        </span>
      ))}
    </kbd>
  );
}

/* ---------- Relative time ---------- */

const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["second", 60],
  ["minute", 60],
  ["hour", 24],
  ["day", 7],
  ["week", 4.35],
  ["month", 12],
  ["year", Infinity],
];

/** "3 minutes ago", "in 2 days". */
export function formatRelative(date: Date, now = new Date(), locale?: string) {
  let value = (date.getTime() - now.getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  for (const [unit, size] of STEPS) {
    if (Math.abs(value) < size) return unit === "second" && Math.abs(value) < 45 ? rtf.format(0, "second") : rtf.format(Math.round(value), unit);
    value /= size;
  }
  return rtf.format(Math.round(value), "year");
}

export type RelativeTimeProps = {
  date: Date | string | number;
  /** After this many days, show the date instead: "12 Mar 2026". Leave out to always be relative. */
  switchAfterDays?: number;
  locale?: string;
  className?: string;
};

/** A time that reads as "3 hours ago" and keeps itself current. The exact date and time are in its
 *  title and its datetime attribute. */
export function RelativeTime({ date, switchAfterDays, locale, className }: RelativeTimeProps) {
  const d = new Date(date);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  const full = d.toLocaleString(locale, { dateStyle: "long", timeStyle: "short" });
  const old = switchAfterDays !== undefined && Math.abs(now.getTime() - d.getTime()) > switchAfterDays * 86_400_000;
  const text = old ? d.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }) : formatRelative(d, now, locale);
  return (
    <time className={cx("nv-relative-time", className)} dateTime={d.toISOString()} title={full} suppressHydrationWarning>
      {text}
    </time>
  );
}

/* ---------- Copy button ---------- */

export type CopyButtonProps = {
  /** The text that goes to the clipboard. */
  value: string;
  /** Names the button, like "Copy link". */
  label?: string;
  /** Show only the icon. The label is still said and shown as a tooltip. */
  iconOnly?: boolean;
  size?: "xs" | "sm" | "md" | "lg";
  variant?: "secondary" | "ghost";
  onCopy?: () => void;
  className?: string;
};

/** Copies a value and confirms it with a tick and “Copied”, said to screen readers too. */
export function CopyButton({ value, label: labelProp, iconOnly, size = "md", variant = "secondary", onCopy, className }: CopyButtonProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Copy") : labelProp;
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
      onCopy?.();
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  };
  const shown = state === "done" ? tr("Copied") : state === "failed" ? tr("Couldn’t copy") : label;
  const icon: IconSource = state === "done" ? "check" : state === "failed" ? "x-circle" : "copy";
  const iconSize = (size === "md" ? "icon" : `icon-${size}`) as ButtonSize;
  return (
    <>
      <Button
        variant={variant}
        size={iconOnly ? iconSize : size}
        icon={icon}
        aria-label={iconOnly ? label : undefined}
        title={iconOnly ? shown : undefined}
        className={cx("nv-copy", className)}
        data-state={state}
        onClick={copy}
      >
        {!iconOnly && shown}
      </Button>
      <span className="nv-sr-only" role="status">
        {state === "done" ? tr("Copied") : state === "failed" ? tr("Couldn’t copy. Select the text and copy it yourself.") : ""}
      </span>
    </>
  );
}

/* ---------- Truncate ---------- */

export type TruncateProps = {
  children: ReactNode;
  /** The full text, shown on hover. Screen readers always read the whole text. */
  title: string;
  /** The widest it gets before cutting, like 12rem or 200. */
  maxWidth?: number | string;
  /** Cut after this many lines instead of one. */
  lines?: number;
  /** Sit inside a line of text. */
  inline?: boolean;
  className?: string;
};

/** Cuts long text with an ellipsis, like a branch name or a file path, and keeps the full text in
 *  the title. Use it only where the start of the text is enough to recognise it. */
export function Truncate({ children, title, maxWidth, lines, inline, className }: TruncateProps) {
  const style = { maxWidth: typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth, "--lines": lines } as CSSProperties;
  return (
    <span className={cx("nv-truncate", className)} title={title} data-inline={inline ? "" : undefined} data-lines={lines ? "" : undefined} style={style}>
      {children}
    </span>
  );
}

/* ---------- Details ---------- */

export type DetailsProps = {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  /** Details with the same name form an accordion: opening one closes the others. */
  name?: string;
  /** default has an edge; plain is just the line of text. */
  appearance?: "default" | "plain";
  onToggle?: (open: boolean) => void;
  className?: string;
};

/** A section people open when they need it: advanced settings, a long explanation, an answer in
 *  an FAQ. Built on the browser's <details>, so it works before scripts load and find-in-page
 *  opens it. */
export function Details({ summary, children, defaultOpen, name, appearance = "default", onToggle, className }: DetailsProps) {
  return (
    <details className={cx("nv-details", className)} data-appearance={appearance} open={defaultOpen} name={name} onToggle={(e) => onToggle?.(e.currentTarget.open)}>
      <summary className="nv-details__summary">
        <Icon name="chevron-right" className="nv-details__chevron" />
        <span>{summary}</span>
      </summary>
      <div className="nv-details__body">{children}</div>
    </details>
  );
}

/* ---------- Confirmation dialog ---------- */

export type ConfirmOptions = {
  title: string;
  /** What will happen, in one or two sentences. */
  description?: ReactNode;
  /** Name the action: “Delete 3 orders”, not “OK”. */
  confirmLabel?: string;
  cancelLabel?: string;
  /** danger for things that can't be undone. */
  tone?: "default" | "danger";
};

export type ConfirmationDialogProps = ConfirmOptions & {
  open: boolean;
  /** Called with true for confirm and false for cancel, Escape or a click outside. */
  onClose: (confirmed: boolean) => void;
  children?: ReactNode;
};

/** A short dialog that asks people to confirm one action. Focus starts on Cancel, so Enter never
 *  deletes anything by accident. */
export function ConfirmationDialog({ open, onClose, title, description, confirmLabel: confirmLabelProp, cancelLabel: cancelLabelProp, tone = "default", children }: ConfirmationDialogProps) {
  const tr = useLabels();
  const confirmLabel = confirmLabelProp === undefined ? tr("Confirm") : confirmLabelProp;
  const cancelLabel = cancelLabelProp === undefined ? tr("Cancel") : cancelLabelProp;
  const answered = useRef(false);
  const cancel = useRef<HTMLButtonElement>(null);
  // Runs after the dialog opens (its effect runs first), so focus starts on Cancel.
  useEffect(() => {
    if (open) cancel.current?.focus();
  }, [open]);
  const answer = (yes: boolean) => {
    answered.current = true;
    onClose(yes);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !answered.current) onClose(false);
        answered.current = false;
      }}
    >
      <DialogContent title={title} description={description} size="sm" appearance={tone === "danger" ? "danger" : "default"} showClose={false}>
        {children}
        <DialogFooter>
          <Button ref={cancel} onClick={() => answer(false)}>{cancelLabel}</Button>
          <Button variant={tone === "danger" ? "danger" : "primary"} onClick={() => answer(true)}>
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Ask before an action from anywhere in your code: `if (await confirm({ title: "Delete order?" }))`.
 *  Render the returned element once in the component. */
export function useConfirm(): [(options: ConfirmOptions) => Promise<boolean>, ReactNode] {
  const [request, setRequest] = useState<(ConfirmOptions & { resolve: (yes: boolean) => void }) | null>(null);
  const confirm = useCallback((options: ConfirmOptions) => new Promise<boolean>((resolve) => setRequest({ ...options, resolve })), []);
  const element = request ? (
    <ConfirmationDialog
      {...request}
      open
      onClose={(yes) => {
        request.resolve(yes);
        setRequest(null);
      }}
    />
  ) : null;
  return [confirm, element];
}

/* ---------- Underline nav ---------- */

export type UnderlineNavItem = {
  label: string;
  href?: string;
  icon?: IconSource;
  /** A count after the label. */
  counter?: number;
  current?: boolean;
  onClick?: () => void;
};

export type UnderlineNavProps = {
  items: UnderlineNavItem[];
  /** Names the navigation, like "Repository". */
  label: string;
  className?: string;
};

/** Links across the top of a page, with a line under the current one. What doesn't fit moves into
 *  a More menu; the current page always stays in view. For switching panels on one page, use Tabs. */
export function UnderlineNav({ items, label, className }: UnderlineNavProps) {
  const tr = useLabels();
  const list = useRef<HTMLUListElement>(null);
  const widths = useRef<number[] | null>(null);
  const [shown, setShown] = useState(items.length);
  const signature = items.map((i) => `${i.label}:${i.counter ?? ""}:${typeof i.icon === "object" ? i.icon.name : i.icon ?? ""}`).join("|");
  const measured = useRef("");

  useIsoLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const fit = () => {
      if (measured.current !== signature) {
        const lis = [...el.querySelectorAll<HTMLElement>(":scope > li[data-item]")];
        // Measure with every item in place; show them all first if some are in the menu.
        if (lis.length !== items.length) return setShown(items.length);
        widths.current = [...lis].sort((a, b) => Number(a.dataset.item) - Number(b.dataset.item)).map((li) => li.offsetWidth);
        measured.current = signature;
      }
      if (!widths.current) return;
      const w = widths.current;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const total = w.reduce((a, b) => a + b + gap, -gap);
      if (total <= el.clientWidth) return setShown(items.length);
      let room = el.clientWidth - 72; // the More button
      let count = 0;
      while (count < w.length && room - (w[count] + gap) >= 0) room -= w[count++] + gap;
      setShown(Math.max(1, count));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
     
  }, [signature, shown]);

  // Keep the current page in view: swap it into the last visible slot.
  const order = items.map((_, i) => i);
  const cur = items.findIndex((i) => i.current);
  if (shown < items.length && cur >= shown) {
    order.splice(cur, 1);
    order.splice(shown - 1, 0, cur);
  }
  const visible = order.slice(0, shown);
  const hidden = order.slice(shown);

  const content = (it: UnderlineNavItem) => (
    <>
      {it.icon && <Icon name={it.icon} />}
      <span data-text={it.label}>{it.label}</span>
      {it.counter !== undefined && <CounterLabel count={it.counter} />}
    </>
  );

  return (
    <nav aria-label={label} className={cx("nv-underline-nav", className)}>
      <ul ref={list}>
        {visible.map((i) => {
          const it = items[i];
          return (
            <li key={i} data-item={i}>
              {it.href ? (
                <a href={it.href} className="nv-underline-nav__item" aria-current={it.current ? "page" : undefined} onClick={it.onClick}>
                  {content(it)}
                </a>
              ) : (
                <button type="button" className="nv-underline-nav__item" aria-current={it.current ? "page" : undefined} onClick={it.onClick}>
                  {content(it)}
                </button>
              )}
            </li>
          );
        })}
        {hidden.length > 0 && (
          <li>
            <DropdownMenu>
              <DropdownMenuTrigger variant="ghost" size="sm" iconEnd="chevron-down">
                {tr("More")}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" label={tr("More in {label}", { label: label.toLowerCase() })}>
                {hidden.map((i) => (
                  <DropdownMenuItem
                    key={i}
                    icon={items[i].icon}
                    onSelect={() => {
                      if (items[i].onClick) items[i].onClick();
                      else if (items[i].href) window.location.assign(items[i].href);
                    }}
                  >
                    {items[i].label}
                    {items[i].counter !== undefined && ` (${items[i].counter})`}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        )}
      </ul>
    </nav>
  );
}
