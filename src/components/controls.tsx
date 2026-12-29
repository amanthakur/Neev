"use client";

import { Children, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { arrowKey, isRtl, useControllable } from "../lib/hooks.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { KeybindingHint } from "./bits.tsx";
import { Button, type ButtonSize } from "./button.tsx";
import type { ControlSize } from "./field.tsx";
import { Popup } from "./overlays.tsx";

/* ---------- Close button ---------- */

export type CloseButtonProps = {
  onClick: () => void;
  /** Say what closes: “Close dialog”, “Dismiss message”. */
  label?: string;
  size?: "xs" | "sm" | "md";
  className?: string;
};

/** The ✕ that closes a panel, dialog or message, with a name screen readers can say. */
export function CloseButton({ onClick, label: labelProp, size = "sm", className }: CloseButtonProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Close") : labelProp;
  const s = (size === "md" ? "icon" : `icon-${size}`) as ButtonSize;
  return <Button variant="ghost" size={s} icon="close" aria-label={label} className={cx("nv-close", className)} onClick={onClick} />;
}

/* ---------- Search field ---------- */

export type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  /** Called on Enter. */
  onSubmit?: (value: string) => void;
  /** Names the field: “Search orders”. */
  label: string;
  placeholder?: string;
  /** A key that focuses the field from anywhere, like "/" or "Mod+K". Shown as a hint. */
  shortcut?: string;
  /** Shows a spinner while results load. */
  loading?: boolean;
  size?: ControlSize;
  className?: string;
};

const matches = (e: globalThis.KeyboardEvent, keys: string) => {
  const parts = keys.toLowerCase().split("+");
  const key = parts[parts.length - 1];
  const mod = parts.includes("mod");
  if (mod !== (e.metaKey || e.ctrlKey)) return false;
  return e.key.toLowerCase() === key;
};

/** A search box with a clear button, an optional keyboard shortcut, and a loading state. Escape
 *  clears it. */
export function SearchField({ value, onChange, onSubmit, label, placeholder: placeholderProp, shortcut, loading, size, className }: SearchFieldProps) {
  const tr = useLabels();
  const placeholder = placeholderProp === undefined ? tr("Search") : placeholderProp;
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName));
      if (matches(e, shortcut) && (!typing || shortcut.toLowerCase().includes("mod"))) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);
  return (
    <div className={cx("nv-search", "nv-field-wrap", className)} data-size={size} role="search">
      <Icon name={loading ? "loader" : "search"} className={loading ? "nv-spin" : undefined} />
      <input
        ref={input}
        type="search"
        className="nv-field"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        aria-busy={loading || undefined}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSubmit?.(value);
          if (e.key === "Escape" && value) {
            e.preventDefault();
            onChange("");
          }
        }}
      />
      {value ? (
        <button
          type="button"
          className="nv-search__clear"
          aria-label={tr("Clear search")}
          onClick={() => {
            onChange("");
            input.current?.focus();
          }}
        >
          <Icon name="close" />
        </button>
      ) : (
        shortcut && <KeybindingHint keys={shortcut} size="sm" className="nv-search__hint" />
      )}
    </div>
  );
}

/* ---------- Number field ---------- */

export type NumberFieldProps = {
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Shown after the number and said with it: "kg", "%", "pieces". */
  unit?: string;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  size?: ControlSize;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
};

const clamp = (n: number, min?: number, max?: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

/** A number with − and + buttons. Arrow keys step, Page Up and Down step by ten, Home and End jump to
 *  the limits. People can also type the number. */
export function NumberField({ value, defaultValue = null, onValueChange, min, max, step = 1, unit, size, disabled, invalid, className, ...aria }: NumberFieldProps) {
  const tr = useLabels();
  const [current, setCurrent] = useControllable<number | null>(value, defaultValue, onValueChange);
  const [text, setText] = useState<string | null>(null);
  const shown = text ?? (current === null ? "" : String(current));
  const round = (n: number) => Number(n.toFixed(Math.max(decimals(step), decimals(min ?? 0))));
  const by = (n: number) => setCurrent(round(clamp((current ?? min ?? 0) + n, min, max)));
  const commit = () => {
    if (text === null) return;
    const n = Number(text.replace(/,/g, ""));
    setCurrent(text.trim() === "" || Number.isNaN(n) ? null : round(clamp(n, min, max)));
    setText(null);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const keys: Record<string, () => void> = {
      ArrowUp: () => by(step),
      ArrowDown: () => by(-step),
      PageUp: () => by(step * 10),
      PageDown: () => by(-step * 10),
      ...(min !== undefined ? { Home: () => setCurrent(min) } : {}),
      ...(max !== undefined ? { End: () => setCurrent(max) } : {}),
    };
    if (keys[e.key]) {
      e.preventDefault();
      commit();
      keys[e.key]();
    } else if (e.key === "Enter") commit();
  };
  return (
    <div className={cx("nv-number", className)} data-size={size} data-invalid={invalid ? "" : undefined} data-disabled={disabled ? "" : undefined}>
      <button type="button" tabIndex={-1} aria-label={tr("Decrease")} disabled={disabled || (min !== undefined && (current ?? min) <= min)} onClick={() => by(-step)}>
        <Icon name="minus" />
      </button>
      <input
        type="text"
        inputMode={step % 1 === 0 && (min ?? 0) % 1 === 0 ? "numeric" : "decimal"}
        role="spinbutton"
        aria-valuenow={current ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={current === null ? tr("Empty") : `${current}${unit ? ` ${unit}` : ""}`}
        aria-invalid={invalid || undefined}
        value={shown}
        disabled={disabled}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={onKeyDown}
        {...aria}
      />
      {unit && (
        <span className="nv-number__unit" aria-hidden="true">
          {unit}
        </span>
      )}
      <button type="button" tabIndex={-1} aria-label={tr("Increase")} disabled={disabled || (max !== undefined && (current ?? -Infinity) >= max)} onClick={() => by(step)}>
        <Icon name="plus" />
      </button>
    </div>
  );
}

/* ---------- Meter ---------- */

export type MeterProps = {
  /** What is measured: “Storage”, “Password strength”. */
  label: string;
  value: number;
  min?: number;
  max?: number;
  /** Below this, the value is low. */
  low?: number;
  /** Above this, the value is high. */
  high?: number;
  /** Whether high values are good (like battery) or bad (like storage used). */
  goodWhen?: "high" | "low";
  /** The value in words, like “42 of 50 GB”. Shown and said. */
  valueText?: string;
  className?: string;
};

/** A measurement inside a known range, like storage used or a password's strength. For the progress of
 *  a task, use ProgressBar. */
export function Meter({ label, value, min = 0, max = 100, low, high, goodWhen = "high", valueText, className }: MeterProps) {
  const share = (clamp(value, min, max) - min) / (max - min || 1);
  const zone = low !== undefined && value < low ? "low" : high !== undefined && value > high ? "high" : "mid";
  const tone = zone === "mid" ? (low === undefined && high === undefined ? "neutral" : "warning") : (zone === "high") === (goodWhen === "high") ? "good" : "bad";
  const text = valueText ?? `${Math.round(share * 100)}%`;
  return (
    <div className={cx("nv-meter", className)} data-tone={tone}>
      <div className="nv-meter__top" aria-hidden="true">
        <span>{label}</span>
        <span className="nv-meter__value">{text}</span>
      </div>
      <div className="nv-meter__bar" role="meter" aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={text}>
        <span style={{ width: `${share * 100}%` }} />
      </div>
    </div>
  );
}

/* ---------- Chips ---------- */

export type ChipOption = { value: string; label: string; icon?: IconSource; count?: number };

export type ChipGroupProps = {
  options: ChipOption[];
  /** Names the group: “Filter by status”. */
  label: string;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Allow several at once. With false, picking one turns the others off. */
  multiple?: boolean;
  className?: string;
};

/** Small toggles in a row, for filters and quick choices. A chosen chip shows a tick, so the state
 *  isn't shown by colour alone. */
export function ChipGroup({ options, label, value, defaultValue = [], onValueChange, multiple = true, className }: ChipGroupProps) {
  const [on, setOn] = useControllable(value, defaultValue, onValueChange);
  const toggle = (v: string) => setOn(on.includes(v) ? on.filter((x) => x !== v) : multiple ? [...on, v] : [v]);
  return (
    <div role="group" aria-label={label} className={cx("nv-chips", className)}>
      {options.map((o) => {
        const pressed = on.includes(o.value);
        return (
          <button key={o.value} type="button" className="nv-chip" aria-pressed={pressed} onClick={() => toggle(o.value)}>
            <Icon name={pressed ? "check" : o.icon ?? "plus"} />
            {o.label}
            {o.count !== undefined && <span className="nv-chip__count">{o.count.toLocaleString()}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Colour picker ---------- */

export type ColorPickerProps = {
  value: string;
  onChange: (hex: string) => void;
  /** Names the colour: “Brand colour”. */
  label: string;
  /** Preset colours to pick from, as hex, with optional names. */
  swatches?: (string | { hex: string; name: string })[];
  className?: string;
};

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
const normal = (h: string) => {
  const m = h.trim().replace(/^#/, "");
  return `#${(m.length === 3 ? m.split("").map((c) => c + c).join("") : m).toLowerCase()}`;
};

/** A swatch that opens preset colours, a hex field and the system colour picker. */
export function ColorPicker({ value, onChange, label, swatches = [], className }: ColorPickerProps) {
  const tr = useLabels();
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const bad = draft !== null && !HEX.test(draft);
  const list = swatches.map((s) => (typeof s === "string" ? { hex: normal(s), name: normal(s) } : { hex: normal(s.hex), name: s.name }));
  const named = list.find((s) => s.hex === normal(value))?.name;
  return (
    <Popup
      label={label}
      className={cx("nv-color", className)}
      trigger={(p) => (
        <button {...p} type="button" className="nv-color__trigger">
          <span className="nv-color__swatch" style={{ "--c": value } as CSSProperties} />
          <span className="nv-color__value">{named && named !== normal(value) ? `${named}, ${normal(value)}` : normal(value)}</span>
          <span className="nv-sr-only">, {label}</span>
          <Icon name="chevron-down" />
        </button>
      )}
    >
      <div className="nv-color__panel">
        {list.length > 0 && (
          <div role="radiogroup" aria-label={tr("Preset colours")} className="nv-color__grid">
            {list.map((s) => (
              <button
                key={s.hex}
                type="button"
                role="radio"
                aria-checked={s.hex === normal(value)}
                aria-label={s.name}
                title={s.name}
                className="nv-color__preset"
                style={{ "--c": s.hex } as CSSProperties}
                onClick={() => {
                  onChange(s.hex);
                  setDraft(null);
                }}
              >
                {s.hex === normal(value) && <Icon name="check" />}
              </button>
            ))}
          </div>
        )}
        <div className="nv-color__custom">
          <label htmlFor={`${id}-hex`} className="nv-label">
            {tr("Hex")}
          </label>
          <div className="nv-color__row">
            <input
              id={`${id}-hex`}
              className="nv-field"
              data-size="sm"
              value={draft ?? normal(value)}
              aria-invalid={bad || undefined}
              aria-describedby={bad ? `${id}-err` : undefined}
              spellCheck={false}
              onChange={(e) => {
                setDraft(e.target.value);
                if (HEX.test(e.target.value)) onChange(normal(e.target.value));
              }}
              onBlur={() => !bad && setDraft(null)}
            />
            <label className="nv-color__native">
              <span className="nv-sr-only">{tr("More colours")}</span>
              <input type="color" value={normal(value).length === 7 ? normal(value) : "#000000"} onChange={(e) => onChange(e.target.value)} />
              <Icon name="palette" />
            </label>
          </div>
          {bad && (
            <p id={`${id}-err`} className="nv-color__err">
              {tr("Use 3 or 6 hex digits, like #4f46e5.")}
            </p>
          )}
        </div>
      </div>
    </Popup>
  );
}

/* ---------- Carousel ---------- */

export type CarouselProps = {
  /** Each child is one slide. */
  children: ReactNode;
  /** Names the carousel: “Featured products”. */
  label: string;
  /** How many slides show at once on wide screens. Phones show one and a peek of the next. */
  perView?: number;
  className?: string;
};

/** Slides people move through with buttons, dots, swipe or the arrow keys. It never moves by itself,
 *  so nobody loses what they were reading. */
/** How far a slide is from the start edge of its track. */
function startOffset(slide: Element, track: Element) {
  const [s, t] = [slide.getBoundingClientRect(), track.getBoundingClientRect()];
  return isRtl(track) ? s.right - t.right : s.left - t.left;
}

export function Carousel({ children, label, perView = 1, className }: CarouselProps) {
  const tr = useLabels();
  const slides = Children.toArray(children);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const pages = Math.max(1, slides.length - perView + 1);

  const go = (i: number) => {
    const el = track.current;
    const target = el?.children[Math.max(0, Math.min(pages - 1, i))] as HTMLElement | undefined;
    if (!el || !target) return;
    const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy?.({ left: startOffset(target, el), behavior: reduce ? "auto" : "smooth" });
    setIndex(Math.max(0, Math.min(pages - 1, i)));
  };
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const kids = [...el.children] as HTMLElement[];
      let best = 0;
      kids.forEach((k, i) => {
        if (Math.abs(startOffset(k, el)) < Math.abs(startOffset(kids[best], el))) best = i;
      });
      setIndex(Math.min(best, pages - 1));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [pages]);

  return (
    <section
      className={cx("nv-carousel", className)}
      aria-roledescription={tr("carousel")}
      aria-label={label}
      style={{ "--per-view": perView } as CSSProperties}
      onKeyDown={(e) => {
        const key = arrowKey(e);
        if (key === "ArrowRight") go(index + 1);
        if (key === "ArrowLeft") go(index - 1);
      }}
    >
      <div className="nv-carousel__controls">
        <Button size="icon-sm" icon="chevron-left" aria-label={tr("Previous slide")} disabled={index === 0} onClick={() => go(index - 1)} />
        <Button size="icon-sm" icon="chevron-right" aria-label={tr("Next slide")} disabled={index >= pages - 1} onClick={() => go(index + 1)} />
      </div>
      <div ref={track} className="nv-carousel__track" tabIndex={0} role="group" aria-label={tr("Slides, scroll sideways")}>
        {slides.map((s, i) => (
          <div key={i} className="nv-carousel__slide" role="group" aria-roledescription={tr("slide")} aria-label={tr("{position} of {count}", { position: i + 1, count: slides.length })}>
            {s}
          </div>
        ))}
      </div>
      <span className="nv-sr-only" role="status">
        {index > 0 ? tr("Slide {position} of {count}", { position: index + 1, count: slides.length }) : ""}
      </span>
      {pages > 1 && (
        <div className="nv-carousel__dots">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" aria-label={tr("Go to slide {position}", { position: i + 1 })} aria-current={i === index || undefined} onClick={() => go(i)} />
          ))}
        </div>
      )}
    </section>
  );
}
