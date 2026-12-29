"use client";

import { type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { Icon } from "../lib/icons.tsx";

/* ---------- Spinner ---------- */

export type SpinnerProps = {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Inverse is for dark fills, like inside a primary button. */
  appearance?: "inherit" | "accent" | "inverse";
  /** What is loading. Said to screen readers. */
  label?: string;
  className?: string;
};

/** Shows that something is loading when you can't say how long it will take. Under a second, show
 *  nothing; for page content, a Skeleton shows the shape that is coming. */
export function Spinner({ size = "md", appearance = "inherit", label: labelProp, className }: SpinnerProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Loading") : labelProp;
  return (
    <span className={cx("nv-spinner", className)} data-size={size} data-appearance={appearance} role="status">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" className="nv-spinner__track" />
        <circle cx="12" cy="12" r="9.5" className="nv-spinner__arc" />
      </svg>
      <span className="nv-sr-only">{label}</span>
    </span>
  );
}

/* ---------- ProgressBar ---------- */

export type ProgressBarProps = {
  /** From 0 to 1. Leave out while the amount is unknown. */
  value?: number;
  /** Names the task, like "Uploading 12 photos". Required, since the bar has no text of its own. */
  label: string;
  /** Shows the label and percentage above the bar. */
  showLabel?: boolean;
  appearance?: "default" | "success" | "danger" | "inverse";
  className?: string;
};

/** Shows how far a task has got: an upload, an import, a setup. */
export function ProgressBar({ value, label, showLabel, appearance = "default", className }: ProgressBarProps) {
  const pct = value === undefined ? undefined : Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className={cx("nv-progress", className)} data-appearance={appearance}>
      {showLabel && (
        <div className="nv-progress__top" aria-hidden="true">
          <span>{label}</span>
          {pct !== undefined && <span className="nv-progress__pct">{pct}%</span>}
        </div>
      )}
      <div
        className="nv-progress__track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        data-indeterminate={pct === undefined ? "" : undefined}
      >
        <span className="nv-progress__fill" style={pct === undefined ? undefined : { width: `${pct}%` }} />
      </div>
    </div>
  );
}

/* ---------- ProgressDots ---------- */

export type ProgressDotsProps = {
  count: number;
  /** The current step, from 0. */
  selected: number;
  /** Lets people jump to a step by pressing its dot. */
  onSelect?: (index: number) => void;
  /** What the steps are, like "Onboarding step". Read as “{label} 2 of 4”. */
  label?: string;
  size?: "sm" | "md";
  className?: string;
};

/** Small dots for where you are in a short sequence: onboarding cards, a carousel, a tour. For
 *  named steps in a process, use ProgressTracker. */
export function ProgressDots({ count, selected, onSelect, label: labelProp, size = "md", className }: ProgressDotsProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Step") : labelProp;
  if (!onSelect) {
    return (
      <div className={cx("nv-dots", className)} data-size={size} role="img" aria-label={tr("{label} {position} of {count}", { label, position: selected + 1, count })}>
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="nv-dots__dot" data-current={i === selected ? "" : undefined} />
        ))}
      </div>
    );
  }
  return (
    <div className={cx("nv-dots", className)} data-size={size} role="group" aria-label={label}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          className="nv-dots__dot"
          data-current={i === selected ? "" : undefined}
          aria-current={i === selected ? "step" : undefined}
          aria-label={tr("{label} {position} of {count}", { label, position: i + 1, count })}
          onClick={() => onSelect(i)}
        />
      ))}
    </div>
  );
}

/* ---------- ProgressTracker ---------- */

export type TrackerStep = {
  id: string;
  label: ReactNode;
  status: "done" | "current" | "todo" | "disabled";
  /** Makes a done step a link back to it. */
  href?: string;
  onClick?: () => void;
};

/** The named steps of a process and where people are in it: checkout, setup, an order's journey. */
export function ProgressTracker({ steps, label: labelProp, className }: { steps: TrackerStep[]; label?: string; className?: string }) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Progress") : labelProp;
  const done = steps.filter((s) => s.status === "done").length;
  return (
    <nav className={cx("nv-tracker", className)} aria-label={label}>
      <ol style={{ ["--nv-tracker-count" as string]: steps.length }}>
        {steps.map((s, i) => {
          const inner = (
            <>
              <span className="nv-tracker__marker" aria-hidden="true">
                {s.status === "done" ? <Icon name="check" /> : i + 1}
              </span>
              <span className="nv-tracker__label">{s.label}</span>
              {s.status === "done" && <span className="nv-sr-only">{tr(", done")}</span>}
            </>
          );
          const clickable = s.status === "done" && (s.href || s.onClick);
          return (
            <li key={s.id} className="nv-tracker__step" data-status={s.status} aria-current={s.status === "current" ? "step" : undefined}>
              {clickable && s.href ? (
                <a className="nv-tracker__link" href={s.href}>
                  {inner}
                </a>
              ) : clickable ? (
                <button type="button" className="nv-tracker__link" onClick={s.onClick}>
                  {inner}
                </button>
              ) : (
                <span className="nv-tracker__link" aria-disabled={s.status === "disabled" || undefined}>
                  {inner}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <span className="nv-sr-only">
        {done} {tr("of")} {steps.length} {tr("steps done")}
      </span>
    </nav>
  );
}
