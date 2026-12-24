import { type ComponentProps, type ReactNode } from "react";
export type ButtonGroupProps = ComponentProps<"div"> & {
    /** Names the group, like "Text alignment" or "Date range". */
    label: string;
    /** Sets the size of every button inside. */
    size?: "xs" | "sm" | "md" | "lg" | "xl";
};
/** Buttons joined into one control, for related actions or views: "Day / Week / Month", or
 *  "Bold / Italic / Underline". Put Button elements inside; mark the current one with aria-pressed. */
export declare function ButtonGroup({ label, size, className, ...props }: ButtonGroupProps): import("react").JSX.Element;
export type DividerProps = {
    /** Text in the middle of the line, like "or" or "Older". */
    children?: ReactNode;
    orientation?: "horizontal" | "vertical";
    /** Where the text sits on a horizontal line. */
    align?: "start" | "center";
    className?: string;
};
/** A line between groups of content. With text, it names what follows. Prefer space to lines;
 *  use a divider when space alone doesn't show where one group ends. */
export declare function Divider({ children, orientation, align, className }: DividerProps): import("react").JSX.Element;
export type SectionHeaderProps = {
    title: ReactNode;
    /** An id for the heading, so a section can take its name from it with aria-labelledby. */
    titleId?: string;
    description?: ReactNode;
    /** Buttons or links on the right. */
    actions?: ReactNode;
    /** Tabs or filters under the title. */
    children?: ReactNode;
    /** h2 by default. */
    headingLevel?: 2 | 3 | 4;
    /** A line under the header. */
    divider?: boolean;
    className?: string;
};
/** The heading of a section inside a page, like "Team members" in settings, with its actions. */
export declare function SectionHeader({ title, titleId, description, actions, children, headingLevel, divider, className }: SectionHeaderProps): import("react").JSX.Element;
export type AppliedFilter = {
    id: string;
    label: ReactNode;
};
export type FilterBarProps = {
    /** A search box at the start. */
    search?: {
        value: string;
        onChange: (value: string) => void;
        placeholder?: string;
        label?: string;
    };
    /** Controls that add filters, like a Combobox or a Popup with checkboxes. */
    children?: ReactNode;
    /** Filters in use, shown as removable chips under the bar. */
    applied?: AppliedFilter[];
    onRemove?: (id: string) => void;
    onClearAll?: () => void;
    /** How many results match, announced as it changes: "214 orders". */
    resultLabel?: string;
    className?: string;
};
/** Search and filters above a list or table, with the filters in use shown as chips people can
 *  remove one at a time or all at once. */
export declare function FilterBar({ search, children, applied, onRemove, onClearAll, resultLabel, className }: FilterBarProps): import("react").JSX.Element;
