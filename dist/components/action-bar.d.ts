import { type IconSource } from "../lib/icons.tsx";
export type ActionBarAction = {
    id: string;
    /** Said by screen readers and shown in the tooltip and the More menu. */
    label: string;
    icon: IconSource;
    onSelect: () => void;
    disabled?: boolean;
    /** For toggles like Bold: true or false. Leave out for plain actions. */
    pressed?: boolean;
};
export type ActionBarItem = ActionBarAction | {
    id: string;
    divider: true;
};
export type ActionBarProps = {
    items: ActionBarItem[];
    /** Names the toolbar, like "Formatting". */
    label: string;
    size?: "sm" | "md" | "lg";
    className?: string;
};
/** A row of icon buttons that moves what doesn't fit into a More menu. For editors, tables and
 *  panels where the space changes. Arrow keys move between buttons; Tab leaves the bar. */
export declare function ActionBar({ items, label, size, className }: ActionBarProps): import("react").JSX.Element;
