import { type ReactNode } from "react";
export type TreeColumn<T> = {
    key: string;
    header: ReactNode;
    cell: (item: T) => ReactNode;
    /** A CSS width, like "8rem" or "30%". */
    width?: string;
    align?: "start" | "end";
};
export type TableTreeProps<T> = {
    columns: TreeColumn<T>[];
    items: T[];
    getKey: (item: T) => string;
    getChildren: (item: T) => T[] | undefined;
    /** Names the tree, like "Product categories". */
    label: string;
    expanded?: string[];
    defaultExpanded?: string[];
    onExpandedChange?: (keys: string[]) => void;
    className?: string;
};
/** A table whose rows hold rows: categories and their products, a folder of documents, an order and
 *  its items. The first column expands and collapses. Keyboard: arrows move between rows, Right
 *  opens or goes into a row, Left closes it or goes to its parent, Home and End to the ends. */
export declare function TableTree<T>({ columns, items, getKey, getChildren, label, expanded, defaultExpanded, onExpandedChange, className }: TableTreeProps<T>): import("react").JSX.Element;
