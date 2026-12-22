import { type ComponentProps, type ReactNode } from "react";
import { type ISODate } from "../lib/dates.ts";
import { type IconSource } from "../lib/icons.tsx";
export type LabelTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger";
export type LozengeProps = ComponentProps<"span"> & {
    /** The state it shows: success for done, info for in progress, accent for new, warning for
     *  needs a look, danger for failed or removed. */
    tone?: LabelTone;
    /** A filled version, for the one status that matters most on a screen. */
    bold?: boolean;
    /** Long text is cut with an ellipsis past this width. */
    maxWidth?: string;
};
/** A compact status, like “In progress” or “Shipped”. One or two words, in sentence case. For
 *  counts use Badge; for categories people add and remove, use Tag. */
export declare function Lozenge({ tone, bold, maxWidth, className, style, children, ...props }: LozengeProps): import("react").JSX.Element;
export type TagProps = {
    children: ReactNode;
    tone?: LabelTone;
    icon?: IconSource;
    /** Makes the tag a link to everything with that tag. */
    href?: string;
    /** Shows a remove button. Its label is “Remove {text}”. */
    onRemove?: () => void;
    /** The text for the remove button's label, when children aren't plain text. */
    removeLabel?: string;
    className?: string;
};
/** A label people can add, remove or follow, like a product category or a customer group. */
export declare function Tag({ children, tone, icon, href, onRemove, removeLabel, className }: TagProps): import("react").JSX.Element;
/** A row of tags that wraps. Each tag becomes a list item, so screen readers say how many. */
export declare function TagGroup({ children, label, align, className }: {
    children: ReactNode;
    label: string;
    align?: "start" | "end";
    className?: string;
}): import("react").JSX.Element;
export type DateLabelProps = {
    /** "2026-12-18". */
    value: ISODate;
    /** For due dates: past dates turn red and say “overdue”, today turns amber. */
    due?: boolean;
    /** Set the colour yourself instead. */
    tone?: LabelTone;
    locale?: string;
    format?: Intl.DateTimeFormatOptions;
    className?: string;
};
/** A date as a compact label, like a due date on a task. Due dates change colour as they pass. */
export declare function DateLabel({ value, due, tone, locale, format, className }: DateLabelProps): import("react").JSX.Element;
