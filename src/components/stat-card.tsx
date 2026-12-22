import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { Icon, type IconName } from "../lib/icons.tsx";
import { FeaturedIcon } from "./featured-icon.tsx";
import { Skeleton } from "./feedback.tsx";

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
  icon?: IconName;
  /** Shows the icon as a featured icon above the label, instead of small beside it. */
  featured?: boolean;
  /** Controls in the top-right corner, like a DropdownMenu of actions. */
  actions?: ReactNode;
  /** A row under a divider, like a link to the full report. */
  footer?: ReactNode;
  /** A few numbers drawn as a small line, oldest first. */
  trend?: number[];
  loading?: boolean;
  /** The deep purple card with the block print in its corner. Use it for the one number that matters most. */
  highlight?: boolean;
};

function Sparkline({ points }: { points: number[] }) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const span = Math.max(...points) - min || 1;
  const d = points.map((p, i) => `${i ? "L" : "M"}${((i / (points.length - 1)) * 100).toFixed(2)} ${(28 - ((p - min) / span) * 24).toFixed(2)}`).join(" ");
  return (
    <svg className="nv-stat__spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
      <path className="nv-stat__spark-area" d={`${d} L100 30 L0 30 Z`} />
      <path d={d} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** One number that matters, how it changed, and whether that change is good. The direction is also
 *  said in words, so it never depends on colour or the arrow alone. */
export function StatCard({ label, value, change, changeLabel = "vs last period", goodWhen = "up", icon, featured, actions, footer, trend, loading = false, highlight = false, className, ...props }: StatCardProps) {
  const dir = change === undefined || change === 0 ? "flat" : change > 0 ? "up" : "down";
  const tone = dir === "flat" ? "neutral" : dir === goodWhen ? "good" : "bad";
  const amount = change === undefined ? "" : `${Math.abs(change).toLocaleString("en", { maximumFractionDigits: 1 })}%`;
  return (
    <div className={cx("nv-stat", highlight && "nv-highlight", className)} data-theme={highlight ? "dark" : undefined} aria-busy={loading || undefined} {...props}>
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
          <p className="nv-stat__value">{value}</p>
          {change !== undefined && (
            <p className="nv-stat__change">
              <span className="nv-stat__delta" data-tone={tone}>
                <Icon name={dir === "up" ? "arrow-up-right" : dir === "down" ? "arrow-down-right" : "arrow-right"} />
                <span className="nv-sr-only">{dir === "flat" ? "No change" : dir === "up" ? "Up" : "Down"}</span>
                {dir !== "flat" && amount}
              </span>
              <span>{changeLabel}</span>
            </p>
          )}
          {trend && <Sparkline points={trend} />}
        </>
      )}
      {footer && <div className="nv-stat__footer">{footer}</div>}
    </div>
  );
}
