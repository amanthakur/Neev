import type { ComponentProps, ReactNode } from "react";
import { type IconName } from "../lib/icons.tsx";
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
/** One number that matters, how it changed, and whether that change is good. The direction is also
 *  said in words, so it never depends on colour or the arrow alone. */
export declare function StatCard({ label, value, change, changeLabel, goodWhen, icon, featured, actions, footer, trend, loading, highlight, className, ...props }: StatCardProps): import("react").JSX.Element;
