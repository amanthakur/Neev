import { type ReactNode } from "react";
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
export declare function Spinner({ size, appearance, label: labelProp, className }: SpinnerProps): import("react").JSX.Element;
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
export declare function ProgressBar({ value, label, showLabel, appearance, className }: ProgressBarProps): import("react").JSX.Element;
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
export declare function ProgressDots({ count, selected, onSelect, label: labelProp, size, className }: ProgressDotsProps): import("react").JSX.Element;
export type TrackerStep = {
    id: string;
    label: ReactNode;
    status: "done" | "current" | "todo" | "disabled";
    /** Makes a done step a link back to it. */
    href?: string;
    onClick?: () => void;
};
/** The named steps of a process and where people are in it: checkout, setup, an order's journey. */
export declare function ProgressTracker({ steps, label: labelProp, className }: {
    steps: TrackerStep[];
    label?: string;
    className?: string;
}): import("react").JSX.Element;
