import { type ReactNode } from "react";
export type SortableListProps<T> = {
    items: T[];
    getKey: (item: T) => string;
    /** A short name for each item, used in instructions and announcements: “Moved Pune to position 2”. */
    getLabel: (item: T) => string;
    renderItem: (item: T) => ReactNode;
    /** Called with the items in their new order. */
    onReorder: (items: T[]) => void;
    /** Names the list, like "Delivery stops". */
    label: string;
    className?: string;
};
/** A list people put in order by dragging the handle, or with the keyboard: Space picks an item up,
 *  the arrow keys move it, Space drops it and Escape puts it back. Each move is announced. */
export declare function SortableList<T>({ items, getKey, getLabel, renderItem, onReorder, label, className }: SortableListProps<T>): import("react").JSX.Element;
