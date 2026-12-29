"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useControllable, useIsoLayoutEffect, useOutsidePress } from "../lib/hooks.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";

/* ---------- CodeInput ---------- */

export type CodeInputProps = {
  /** How many characters, usually 4 or 6. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Called once every box is filled. */
  onComplete?: (value: string) => void;
  /** Digits only, or letters and digits. */
  type?: "number" | "text";
  /** Names the code, like "Verification code". */
  label: string;
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
};

/** Boxes for a one-time code from a text or email. Typing moves to the next box, Backspace goes
 *  back, and pasting the whole code fills every box. Phones offer the code from the message. */
export function CodeInput({ length = 6, value, defaultValue = "", onChange, onComplete, type = "number", label, invalid, disabled, autoFocus, className }: CodeInputProps) {
  const tr = useLabels();
  const [code, setCode] = useControllable<string>(value, defaultValue, onChange);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const groupId = useId();
  const allowed = type === "number" ? /[0-9]/ : /[0-9a-z]/i;
  const clean = (s: string) => s.split("").filter((c) => allowed.test(c)).join("").slice(0, length);
  const focusBox = (i: number) => boxes.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  const write = (next: string, focusAt?: number) => {
    const v = next.slice(0, length);
    setCode(v);
    if (focusAt !== undefined) focusBox(focusAt);
    if (v.length === length && !v.includes(" ")) onComplete?.(v);
  };

  return (
    <div role="group" aria-labelledby={groupId} className={cx("nv-code-input", className)} data-invalid={invalid ? "" : undefined}>
      <span id={groupId} className="nv-sr-only">
        {label}
      </span>
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            boxes.current[i] = el;
          }}
          className="nv-code-input__box"
          value={code[i]?.trim() ?? ""}
          inputMode={type === "number" ? "numeric" : "text"}
          autoComplete={i === 0 ? "one-time-code" : "off"}
          autoFocus={autoFocus && i === 0}
          maxLength={length}
          disabled={disabled}
          aria-label={tr("{label}, character {position} of {count}", { label, position: i + 1, count: length })}
          aria-invalid={invalid || undefined}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const typed = clean(e.target.value);
            if (!typed) return;
            if (typed.length > 1) {
              // Pasted or autofilled: spread it from this box on.
              const chars = code.padEnd(length, " ").split("");
              typed.split("").forEach((c, j) => i + j < length && (chars[i + j] = c));
              write(chars.join("").trimEnd(), Math.min(length - 1, i + typed.length));
              return;
            }
            const chars = code.padEnd(length, " ").split("");
            chars[i] = typed;
            write(chars.join("").trimEnd(), i + 1);
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              e.preventDefault();
              const chars = code.padEnd(length, " ").split("");
              if (chars[i] && chars[i] !== " ") {
                chars[i] = " ";
                write(chars.join("").trimEnd());
              } else if (i > 0) {
                chars[i - 1] = " ";
                write(chars.join("").trimEnd(), i - 1);
              }
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              focusBox(i - 1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              focusBox(i + 1);
            }
          }}
        />
      ))}
    </div>
  );
}

/* ---------- Rating ---------- */

export type RatingProps = {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  max?: number;
  /** Shows the rating without letting people change it. Halves are drawn. */
  readOnly?: boolean;
  /** Names it, like "Product rating". */
  label: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

/** Stars for a score out of five: shown read-only for reviews, or as a choice when people rate
 *  something. As a choice it is a radio group, so arrow keys move between stars. */
export function Rating({ value, defaultValue = 0, onChange, max = 5, readOnly, label, size = "md", className }: RatingProps) {
  const tr = useLabels();
  const [v, setV] = useControllable<number>(value, defaultValue, onChange);
  const [hover, setHover] = useState<number | null>(null);
  const name = useId();
  if (readOnly) {
    return (
      <span className={cx("nv-rating", className)} data-size={size} role="img" aria-label={tr("{label}: {stars} out of {max}", { label, stars: v, max })}>
        {Array.from({ length: max }, (_, i) => {
          const fill = Math.max(0, Math.min(1, v - i));
          return (
            <span key={i} className="nv-rating__star" style={{ ["--fill" as string]: `${fill * 100}%` }} aria-hidden="true">
              <Icon name="star" />
              <Icon name="star" className="nv-rating__on" />
            </span>
          );
        })}
      </span>
    );
  }
  const shown = hover ?? v;
  return (
    <div role="radiogroup" aria-label={label} className={cx("nv-rating", className)} data-size={size} onPointerLeave={() => setHover(null)}>
      {Array.from({ length: max }, (_, i) => (
        <label key={i} className="nv-rating__star nv-rating__choice" style={{ ["--fill" as string]: i < shown ? "100%" : "0%" }} onPointerEnter={() => setHover(i + 1)}>
          <input type="radio" name={name} value={i + 1} checked={v === i + 1} onChange={() => setV(i + 1)} className="nv-sr-only" aria-label={`${i + 1} ${i === 0 ? "star" : "stars"}`} />
          <Icon name="star" />
          <Icon name="star" className="nv-rating__on" />
        </label>
      ))}
    </div>
  );
}

/* ---------- ContextMenu ---------- */

export type ContextMenuItem =
  | { label: string; icon?: IconSource; shortcut?: string; onSelect: () => void; danger?: boolean; disabled?: boolean }
  | "separator";

export type ContextMenuProps = {
  items: ContextMenuItem[];
  /** The area that gets the menu. It should be focusable, so keyboard users can open the menu too. */
  children: ReactNode;
  /** Names the menu, like "Order actions". */
  label: string;
  className?: string;
};

/** A menu that opens where people right-click, or with Shift+F10 or the Menu key. Use it as a
 *  shortcut for actions that are also available elsewhere; people don't expect it on the web. */
export function ContextMenu({ items, children, label, className }: ContextMenuProps) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const menuId = useId();
  const open = pos !== null;
  useOutsidePress(open, [menu], () => setPos(null));

  // Show in the top layer, keep it on screen, and focus the first item.
  useIsoLayoutEffect(() => {
    const m = menu.current;
    if (!m) return;
    if (open) {
      if (!m.matches(":popover-open")) m.showPopover?.();
      const r = m.getBoundingClientRect();
      m.style.left = `${Math.min(pos!.x, window.innerWidth - r.width - 8)}px`;
      m.style.top = `${Math.min(pos!.y, window.innerHeight - r.height - 8)}px`;
      m.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')?.focus();
    } else if (m.matches?.(":popover-open")) {
      m.hidePopover?.();
    }
  }, [open, pos]);

  const close = () => {
    setPos(null);
    opener.current?.focus();
  };
  const itemsEls = () => Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? []);

  return (
    <>
      <div
        ref={area}
        className={cx("nv-context-area", className)}
        aria-haspopup="menu"
        onContextMenu={(e) => {
          e.preventDefault();
          opener.current = (document.activeElement as HTMLElement) ?? area.current;
          setPos({ x: e.clientX, y: e.clientY });
        }}
        onKeyDown={(e) => {
          if ((e.shiftKey && e.key === "F10") || e.key === "ContextMenu") {
            e.preventDefault();
            opener.current = document.activeElement as HTMLElement;
            const r = (e.target as HTMLElement).getBoundingClientRect();
            setPos({ x: r.left + 8, y: r.bottom + 4 });
          }
        }}
      >
        {children}
      </div>
      <div
        ref={menu}
        id={menuId}
        role="menu"
        aria-label={label}
        popover="manual"
        className="nv-menu nv-context-menu"
        onKeyDown={(e) => {
          const els = itemsEls();
          const at = els.indexOf(document.activeElement as HTMLElement);
          if (e.key === "ArrowDown") {
            e.preventDefault();
            els[(at + 1) % els.length]?.focus();
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            els[(at - 1 + els.length) % els.length]?.focus();
          } else if (e.key === "Home") {
            e.preventDefault();
            els[0]?.focus();
          } else if (e.key === "End") {
            e.preventDefault();
            els[els.length - 1]?.focus();
          } else if (e.key === "Escape" || e.key === "Tab") {
            e.preventDefault();
            close();
          }
        }}
      >
        {open &&
          items.map((it, i) =>
            it === "separator" ? (
              <div key={`sep-${i}`} role="separator" className="nv-menu__separator" />
            ) : (
              <div
                key={it.label}
                role="menuitem"
                tabIndex={-1}
                aria-disabled={it.disabled || undefined}
                data-tone={it.danger ? "danger" : undefined}
                className="nv-menu__item"
                onClick={() => {
                  if (it.disabled) return;
                  close();
                  it.onSelect();
                }}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && !it.disabled) {
                    e.preventDefault();
                    close();
                    it.onSelect();
                  }
                }}
              >
                {it.icon && <Icon name={it.icon} />}
                <span className="nv-menu__label">{it.label}</span>
                {it.shortcut && <kbd className="nv-menu__shortcut">{it.shortcut}</kbd>}
              </div>
            ),
          )}
      </div>
    </>
  );
}

/* ---------- BadgeGroup ---------- */

export type BadgeGroupProps = {
  /** The short tag inside, like "New" or "v2.0". */
  badge: ReactNode;
  /** The message after it. */
  children: ReactNode;
  tone?: "accent" | "neutral" | "success" | "warning" | "danger" | "info";
  /** Makes it a link, with an arrow. */
  href?: string;
  onClick?: () => void;
  /** Puts the badge after the message instead of before. */
  badgeEnd?: boolean;
  className?: string;
};

/** A short announcement with a tag, like “New · Search everything with ⌘K →”. Use one at a time,
 *  at the top of a page or above a heading. */
export function BadgeGroup({ badge, children, tone = "accent", href, onClick, badgeEnd, className }: BadgeGroupProps) {
  const inner = (
    <>
      {!badgeEnd && <span className="nv-badge-group__badge">{badge}</span>}{" "}
      <span className="nv-badge-group__text">{children}</span>
      {badgeEnd && (
        <>
          {" "}
          <span className="nv-badge-group__badge">{badge}</span>
        </>
      )}
      {(href || onClick) && <Icon name="arrow-right" className="nv-badge-group__arrow" />}
    </>
  );
  const common = { className: cx("nv-badge-group", className), "data-tone": tone, "data-end": badgeEnd ? "" : undefined };
  if (href) {
    return (
      <a {...common} href={href}>
        {inner}
      </a>
    );
  }
  if (onClick) {
    return (
      <button {...common} type="button" onClick={onClick}>
        {inner}
      </button>
    );
  }
  return <span {...common}>{inner}</span>;
}
