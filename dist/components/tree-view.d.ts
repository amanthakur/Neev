import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type TreeNode = {
    id: string;
    label: string;
    icon?: IconSource;
    /** Something at the end of the row, like a count. */
    after?: ReactNode;
    children?: TreeNode[];
    disabled?: boolean;
};
export type TreeViewProps = {
    items: TreeNode[];
    /** Names the tree, like "Folders". */
    label: string;
    selected?: string | null;
    defaultSelected?: string | null;
    onSelect?: (id: string) => void;
    expanded?: string[];
    defaultExpanded?: string[];
    onExpandedChange?: (ids: string[]) => void;
    className?: string;
};
/** A tree of folders, categories or pages to move around. One tab stop; arrows move, Right opens,
 *  Left closes or goes to the parent, Enter or Space selects, and typing a letter jumps to the next
 *  item that starts with it. */
export declare function TreeView({ items, label, selected, defaultSelected, onSelect, expanded, defaultExpanded, onExpandedChange, className }: TreeViewProps): import("react").JSX.Element;
