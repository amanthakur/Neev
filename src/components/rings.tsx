import { useId, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { LabelWords } from "../lib/labels.tsx";

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/* ---------- ProgressCircle ---------- */

export type ProgressCircleProps = {
  /** From 0 to 1. */
  value: number;
  /** Names what is measured, like "Storage used". */
  label: string;
  size?: "sm" | "md" | "lg";
  /** Text in the middle. Defaults to the percentage; pass null for none. */
  children?: ReactNode | null;
  tone?: "accent" | "success" | "warning" | "danger";
  className?: string;
};

/** How full or how done something is, as a ring: storage used, profile complete, a quota. */
export function ProgressCircle({ value, label, size = "md", children, tone = "accent", className }: ProgressCircleProps) {
  const pct = Math.round(clamp(value) * 100);
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <div
      className={cx("nv-ring", className)}
      data-size={size}
      data-tone={tone}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={r} className="nv-ring__track" />
        <circle cx="50" cy="50" r={r} className="nv-ring__bar" strokeDasharray={c} strokeDashoffset={c * (1 - clamp(value))} />
      </svg>
      {children !== null && (
        <span className="nv-ring__centre" aria-hidden="true">
          {children ?? `${pct}%`}
        </span>
      )}
    </div>
  );
}

/* ---------- Gauge (several rings) ---------- */

export type GaugeProps = {
  /** Up to four measures, outermost first. */
  rings: { label: string; value: number; display?: string }[];
  /** Names the whole gauge, like "Today’s goals". */
  label: string;
  /** Text in the middle, like a total. */
  centre?: ReactNode;
  size?: "md" | "lg";
  className?: string;
};

/** Several measures as rings inside each other, with a legend that gives each value in words. */
export function Gauge({ rings, label, centre, size = "md", className }: GaugeProps) {
  const id = useId();
  return (
    <figure className={cx("nv-gauge", className)} data-size={size} aria-labelledby={`${id}-cap`}>
      <figcaption id={`${id}-cap`} className="nv-sr-only">
        {label}
      </figcaption>
      <div className="nv-gauge__rings" aria-hidden="true">
        <svg viewBox="0 0 100 100">
          {rings.slice(0, 4).map((ring, i) => {
            const r = 44 - i * 11;
            const c = 2 * Math.PI * r;
            return (
              <g key={ring.label} style={{ color: `var(--nv-chart-${i + 1})` }}>
                <circle cx="50" cy="50" r={r} className="nv-ring__track" />
                <circle cx="50" cy="50" r={r} className="nv-ring__bar" strokeDasharray={c} strokeDashoffset={c * (1 - clamp(ring.value))} />
              </g>
            );
          })}
        </svg>
        {centre && <span className="nv-gauge__centre">{centre}</span>}
      </div>
      <ul className="nv-gauge__legend">
        {rings.slice(0, 4).map((ring, i) => (
          <li key={ring.label}>
            <span className="nv-gauge__swatch" style={{ background: `var(--nv-chart-${i + 1})` }} aria-hidden="true" />
            <span className="nv-gauge__label">{ring.label}</span>
            <span className="nv-gauge__value">{ring.display ?? `${Math.round(clamp(ring.value) * 100)}%`}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/* ---------- DonutChart ---------- */

export type DonutChartProps = {
  /** Up to five parts. Colours come from the chart palette in order. */
  data: { label: string; value: number }[];
  /** A title said to screen readers and used as the figure's name. */
  title: string;
  /** One sentence with the takeaway, shown under the chart. */
  summary?: ReactNode;
  /** Formats values in the legend. */
  format?: (value: number) => string;
  /** Text in the middle. Defaults to the total. */
  centre?: ReactNode;
  centreLabel?: string;
  className?: string;
};

/** Parts of a whole, like orders by channel. Keep it to five parts or fewer; for more, or to compare
 *  sizes closely, use a BarChart. The legend lists every value and share, so the chart never relies
 *  on colour alone. */
export function DonutChart({ data, title, summary, format = (v) => v.toLocaleString(), centre, centreLabel, className }: DonutChartProps) {
  const id = useId();
  const parts = data.slice(0, 5);
  const total = parts.reduce((s, d) => s + Math.max(0, d.value), 0) || 1;
  const r = 40;
  const c = 2 * Math.PI * r;
  const gap = parts.length > 1 ? 1.5 : 0;
  // Where each part starts along the circle: the sum of the parts before it.
  const lengths = parts.map((d) => (Math.max(0, d.value) / total) * c);
  const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <figure className={cx("nv-donut", className)} aria-labelledby={`${id}-t`}>
      <figcaption id={`${id}-t`} className="nv-sr-only">
        {title}
      </figcaption>
      <div className="nv-donut__chart" aria-hidden="true">
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={r} className="nv-donut__track" />
          {parts.map((d, i) => (
            <circle
              key={d.label}
              cx="50"
              cy="50"
              r={r}
              className="nv-donut__seg"
              style={{ stroke: `var(--nv-chart-${i + 1})` }}
              strokeDasharray={`${Math.max(0, lengths[i] - gap)} ${c}`}
              strokeDashoffset={-starts[i]}
            />
          ))}
        </svg>
        <span className="nv-donut__centre">
          <strong>{centre ?? format(total)}</strong>
          <span>{centreLabel ?? <LabelWords text="Total" />}</span>
        </span>
      </div>
      <ul className="nv-donut__legend">
        {parts.map((d, i) => (
          <li key={d.label}>
            <span className="nv-gauge__swatch" style={{ background: `var(--nv-chart-${i + 1})` }} aria-hidden="true" />
            <span className="nv-gauge__label">{d.label}</span>
            <span className="nv-gauge__value">
              {format(d.value)} <span className="nv-donut__pct">{Math.round((Math.max(0, d.value) / total) * 100)}%</span>
            </span>
          </li>
        ))}
      </ul>
      {summary && <p className="nv-donut__summary">{summary}</p>}
    </figure>
  );
}
