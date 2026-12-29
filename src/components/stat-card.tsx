import type { ComponentProps, ReactNode } from "react";
import { curve } from "../lib/curve.ts";
import { cx } from "../lib/cx.ts";
import { LabelWords } from "../lib/labels.tsx";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { FeaturedIcon } from "./featured-icon.tsx";
import { Skeleton } from "./feedback.tsx";
import { NumberRoll } from "./number-roll.tsx";

export type StatCardProps = Omit<ComponentProps<"div">, "children"> & {
  label: string;
  /** Already formatted, for example "₹4,82,300". */
  value: ReactNode;
  /** Percentage change since the last period. 4.2 means +4.2%. */
  change?: number;
  /** What the change compares with, for example "vs last month". */
  changeLabel?: string;
  /** Whether a rise is good news. Set "down" for refunds, costs or wait times. */
  goodWhen?: "up" | "down";
  icon?: IconSource;
  /** Shows the icon as a featured icon above the label, instead of small beside it. */
  featured?: boolean;
  /** Controls in the top-right corner, like a DropdownMenu of actions. */
  actions?: ReactNode;
  /** A row under a divider, like a link to the full report. */
  footer?: ReactNode;
  /** A few numbers drawn as a small line, oldest first. */
  trend?: number[];
  loading?: boolean;
  /** A near-black card. Use it for one number on a screen at most. */
  highlight?: boolean;
  /** No box: the number sits straight on the page. The calm choice for a row of figures. */
  plain?: boolean;
  /** "hero" is for the one number a page opens with. */
  size?: "md" | "hero";
  /** The change in words, like "₹37,400 more than this point in November". Shown in place of `change`. */
  note?: ReactNode;
};

function Sparkline({ points }: { points: number[] }) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const span = Math.max(...points) - min || 1;
  const d = curve(points.map((p, i) => [(i / (points.length - 1)) * 100, 28 - ((p - min) / span) * 24] as const));
  return (
    <svg className="nv-stat__spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
      <path className="nv-stat__spark-area" d={`${d} L100 30 L0 30 Z`} />
      <path d={d} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** One number that matters, how it changed, and whether that change is good. The direction is also
 *  said in words, so it never depends on colour or the arrow alone. */
export function StatCard({ label, value, change, changeLabel, goodWhen = "up", icon, featured, actions, footer, trend, loading = false, highlight = false, plain, size = "md", note, className, ...props }: StatCardProps) {
  const dir = change === undefined || change === 0 ? "flat" : change > 0 ? "up" : "down";
  const tone = dir === "flat" ? "neutral" : dir === goodWhen ? "good" : "bad";
  const amount = change === undefined ? "" : `${Math.abs(change).toLocaleString("en", { maximumFractionDigits: 1 })}%`;
  return (
    <div className={cx("nv-stat", highlight && "nv-highlight", className)} data-theme={highlight ? "dark" : undefined} data-plain={plain || undefined} data-size={size === "hero" ? "hero" : undefined} aria-busy={loading || undefined} {...props}>
      {featured && icon && (
        <div className="nv-stat__head">
          <FeaturedIcon icon={icon} appearance="tile" size="md" />
          {actions && <div className="nv-stat__actions">{actions}</div>}
        </div>
      )}
      <div className="nv-stat__top">
        <p className="nv-stat__label">{label}</p>
        {!featured && icon && !actions && <Icon name={icon} />}
        {!featured && actions && <div className="nv-stat__actions">{actions}</div>}
      </div>
      {loading ? (
        <>
          <Skeleton style={{ height: "2rem", width: "8rem" }} />
          <Skeleton style={{ height: "1rem", width: "10rem" }} />
        </>
      ) : (
        <>
          <p className="nv-stat__value">{typeof value === "string" ? <NumberRoll value={value} /> : value}</p>
          {note && <p className="nv-stat__note">{note}</p>}
          {!note && change !== undefined && (
            <p className="nv-stat__change">
              <span className="nv-stat__delta" data-tone={tone}>
                <Icon name={dir === "up" ? "arrow-up-right" : dir === "down" ? "arrow-down-right" : "arrow-right"} />
                <span className="nv-sr-only">{dir === "flat" ? <LabelWords text="No change" /> : dir === "up" ? <LabelWords text="Up" /> : <LabelWords text="Down" />}</span>
                {dir !== "flat" && amount}
              </span>
              <span>{changeLabel ?? <LabelWords text="vs last period" />}</span>
            </p>
          )}
          {trend && <Sparkline points={trend} />}
        </>
      )}
      {footer && <div className="nv-stat__footer">{footer}</div>}
    </div>
  );
}

/** A row of plain figures with even columns. Give it StatCards with `plain`. */
export function StatRow({ className, ...props }: ComponentProps<"section">) {
  return <section className={cx("nv-stat-row", className)} {...props} />;
}
