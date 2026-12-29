"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useControllable } from "../lib/hooks.ts";

export type RangeProps = Omit<ComponentProps<"input">, "type" | "value" | "defaultValue" | "onChange"> & {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Shows the value beside the label, formatted however you like: `(v) => \`${v}%\``. */
  formatValue?: (value: number) => ReactNode;
  /** A visible label. Leave out only if you label it another way. */
  label?: ReactNode;
  /** Small labels under the track at these values, like the min and max. */
  marks?: { value: number; label: ReactNode }[];
};

/** A slider for choosing a number where the exact value matters less than the feel: a volume, a
 *  discount, a budget. It is the browser's own range input, so keyboard and screen readers work
 *  as people expect. For exact numbers, use a text field. */
export function Range({ value, defaultValue, onChange, min = 0, max = 100, step = 1, formatValue, label, marks, className, id, style, ...props }: RangeProps) {
  const [v, setV] = useControllable<number>(value, defaultValue ?? min, onChange);
  const auto = useId();
  const inputId = id ?? auto;
  const pct = max === min ? 0 : ((v - min) / (max - min)) * 100;
  const shown = formatValue ? formatValue(v) : v;
  return (
    <div className={cx("nv-range", className)} style={style}>
      {(label || formatValue) && (
        <div className="nv-range__top">
          {label && (
            <label htmlFor={inputId} className="nv-label">
              {label}
            </label>
          )}
          <output htmlFor={inputId} className="nv-range__value">
            {shown}
          </output>
        </div>
      )}
      <input
        id={inputId}
        type="range"
        className="nv-range__input"
        min={min}
        max={max}
        step={step}
        value={v}
        aria-valuetext={typeof shown === "string" || typeof shown === "number" ? String(shown) : undefined}
        style={{ ["--nv-range-fill" as string]: `${pct}%` }}
        onChange={(e) => setV(Number(e.target.value))}
        {...props}
      />
      {marks && (
        <div className="nv-range__marks" aria-hidden="true">
          {marks.map((m) => (
            <span key={m.value} style={{ insetInlineStart: `${((m.value - min) / (max - min)) * 100}%` }}>
              {m.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
