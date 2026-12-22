import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type ActionListItem = {
    id: string;
    label: string;
    /** A second line, or text after the label with descriptionLayout "inline". */
    description?: ReactNode;
    /** An icon, or a person's avatar, before the label. */
    leading?: IconSource | {
        avatar: string;
        src?: string;
    };
    /** Something at the end: a count, a keyboard hint, a small icon. */
    trailing?: ReactNode;
    /** Makes the item a link. Only when nothing is selectable. */
    href?: string;
    /** Runs when the item is chosen. With selection, use onSelectedChange instead. */
    onSelect?: () => void;
    disabled?: boolean;
    /** For delete and other actions that can’t be undone. */
    danger?: boolean;
};
export type ActionListGroup = {
    title: string;
    items: ActionListItem[];
};
export type ActionListProps = {
    /** Items, or groups of items with a title. */
    items: (ActionListItem | ActionListGroup)[];
    /** Names the list. */
    label: string;
    /** none: each item is a button or link. single: pick one. multiple: pick several. */
    selectionMode?: "none" | "single" | "multiple";
    selected?: string[];
    defaultSelected?: string[];
    onSelectedChange?: (ids: string[]) => void;
    /** Where the description goes. */
    descriptionLayout?: "block" | "inline";
    /** Lines between items. */
    dividers?: boolean;
    className?: string;
};
/** A list of things people pick or act on, with icons, descriptions and selection. Use it inside
 *  a Popup, a side panel or a settings page. For a menu behind a button, use DropdownMenu. */
export declare function ActionList({ items, label, selectionMode, selected, defaultSelected, onSelectedChange, descriptionLayout, dividers, className }: ActionListProps): import("react").JSX.Element;
