import { type ComponentProps, type ReactNode } from "react";
/** A table whose wrapper scrolls sideways on small screens. Give it a `label`: it names the table and
 *  makes the scroll area reachable by keyboard. */
export declare function Table({ label, className, ...props }: ComponentProps<"table"> & {
    label?: string;
}): import("react").JSX.Element;
export type Column<T> = {
    /** A key of the row, or any unique id for a computed column. */
    key: string;
    header: ReactNode;
    /** What to show. Defaults to row[key]. */
    cell?: (row: T) => ReactNode;
    /** Lets people sort by this column. Uses `sortValue`, or row[key]. */
    sortable?: boolean;
    sortValue?: (row: T) => string | number | Date;
    /** Text the search box matches. Defaults to row[key] for strings and numbers. Return "" to skip. */
    searchValue?: (row: T) => string;
    align?: "start" | "end";
};
export type SortState = {
    key: string;
    direction: "asc" | "desc";
};
export type DataTableProps<T> = {
    columns: Column<T>[];
    data: T[];
    /** A stable id for each row. */
    rowKey: (row: T) => string;
    /** Names the table and its search box, for example "Orders". */
    label: string;
    searchable?: boolean;
    searchPlaceholder?: string;
    pageSize?: number;
    pageSizes?: number[];
    initialSort?: SortState;
    /** Shown when there is no data at all. */
    empty?: ReactNode;
    /** Extra controls beside the search box. */
    toolbar?: ReactNode;
    /** Adds a checkbox to each row and one in the header for all rows that match the search. */
    selectable?: boolean;
    selected?: string[];
    defaultSelected?: string[];
    onSelectionChange?: (keys: string[]) => void;
    /** Buttons shown while rows are selected, like "Mark as shipped". `clear` empties the selection. */
    bulkActions?: (keys: string[], clear: () => void) => ReactNode;
    /** Names a row for its checkbox: "Select order #1042". Defaults to the row key. */
    rowLabel?: (row: T) => string;
    className?: string;
};
/** A table people can search, sort and page through. Sortable headers are buttons and report
 *  aria-sort; the row count is announced as it changes. */
export declare function DataTable<T>({ columns, data, rowKey, label, searchable, searchPlaceholder: searchPlaceholderProp, pageSize: initialPageSize, pageSizes, initialSort, empty, toolbar, selectable, selected, defaultSelected, onSelectionChange, bulkActions, rowLabel, className, }: DataTableProps<T>): import("react").JSX.Element;
