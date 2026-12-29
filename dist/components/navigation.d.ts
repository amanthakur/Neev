import { type ComponentProps, type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type Crumb = {
    label: string;
    href?: string;
    onClick?: () => void;
};
export type BreadcrumbsProps = {
    /** From the top level down. The last item is the current page. */
    items: Crumb[];
    /** With more items than this, the middle ones fold into “…” until pressed. */
    maxItems?: number;
    label?: string;
    className?: string;
};
/** Where the current page sits in the product, with a link to each level above it. */
export declare function Breadcrumbs({ items, maxItems, label: labelProp, className }: BreadcrumbsProps): import("react").JSX.Element;
/** Page numbers to show around the current one, with gaps as "gap". Always 7 slots or fewer. */
export declare function pageItems(page: number, total: number): (number | "gap")[];
export type PaginationProps = {
    /** The current page, from 1. */
    page: number;
    /** How many pages there are. */
    total: number;
    onChange?: (page: number) => void;
    /** Makes pages real links, so people can open them in a new tab or share them. */
    getHref?: (page: number) => string;
    label?: string;
    className?: string;
};
/** Moves between pages of a long list. Shows the first and last pages and the ones around the
 *  current page. Use it under lists people browse; for tables, DataTable has its own. */
export declare function Pagination({ page, total, onChange, getHref, label: labelProp, className }: PaginationProps): import("react").JSX.Element;
/** A list of actions or links shown in place, like a settings sidebar or the inside of a popup.
 *  For a menu that opens from a button, use DropdownMenu. */
export declare function MenuGroup({ className, maxHeight, style, ...props }: ComponentProps<"div"> & {
    maxHeight?: string;
}): import("react").JSX.Element;
/** A titled part of a MenuGroup. */
export declare function MenuSection({ title, separator, children, className }: {
    title?: string;
    separator?: boolean;
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export type MenuItemProps = {
    children: ReactNode;
    description?: ReactNode;
    icon?: IconSource;
    /** Something at the end: a count, a shortcut, a lozenge. */
    after?: ReactNode;
    /** Makes it a link. */
    href?: string;
    onClick?: () => void;
    /** The current page or choice. */
    selected?: boolean;
    disabled?: boolean;
    className?: string;
};
/** One item in a MenuSection. A link when it has `href`, otherwise a button. */
export declare function MenuItem({ children, description, icon, after, href, onClick, selected, disabled, className }: MenuItemProps): import("react").JSX.Element;
