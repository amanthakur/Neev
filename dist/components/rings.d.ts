import { type ReactNode } from "react";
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
export declare function ProgressCircle({ value, label, size, children, tone, className }: ProgressCircleProps): import("react").JSX.Element;
export type GaugeProps = {
    /** Up to four measures, outermost first. */
    rings: {
        label: string;
        value: number;
        display?: string;
    }[];
    /** Names the whole gauge, like "Today’s goals". */
    label: string;
    /** Text in the middle, like a total. */
    centre?: ReactNode;
    size?: "md" | "lg";
    className?: string;
};
/** Several measures as rings inside each other, with a legend that gives each value in words. */
export declare function Gauge({ rings, label, centre, size, className }: GaugeProps): import("react").JSX.Element;
export type DonutChartProps = {
    /** Up to five parts. Colours come from the chart palette in order. */
    data: {
        label: string;
        value: number;
    }[];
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
export declare function DonutChart({ data, title, summary, format, centre, centreLabel, className }: DonutChartProps): import("react").JSX.Element;
