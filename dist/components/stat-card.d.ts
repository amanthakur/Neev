import type { ComponentProps, ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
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
/** One number that matters, how it changed, and whether that change is good. The direction is also
 *  said in words, so it never depends on colour or the arrow alone. */
export declare function StatCard({ label, value, change, changeLabel, goodWhen, icon, featured, actions, footer, trend, loading, highlight, plain, size, note, className, ...props }: StatCardProps): import("react").JSX.Element;
/** A row of plain figures with even columns. Give it StatCards with `plain`. */
export declare function StatRow({ className, ...props }: ComponentProps<"section">): import("react").JSX.Element;
