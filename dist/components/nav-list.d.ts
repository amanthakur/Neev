import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type NavListItem = {
    label: string;
    href?: string;
    icon?: IconSource;
    /** The page people are on. Its parent opens by itself. */
    current?: boolean;
    /** At the end of the row: a count, a badge. */
    trailing?: ReactNode;
    /** Sub-items. The row becomes a button that opens and closes them. */
    children?: NavListItem[];
    defaultOpen?: boolean;
    onClick?: () => void;
};
export type NavListGroup = {
    title: string;
    items: NavListItem[];
};
export type NavListProps = {
    items: (NavListItem | NavListGroup)[];
    /** Names the navigation, like "Settings" or "Repository". */
    label: string;
    className?: string;
};
/** Navigation for the side of a page: links, nested sections and group titles. The current page is
 *  marked with aria-current and a bar at the start. Use it in a sidebar or a settings layout. */
export declare function NavList({ items, label, className }: NavListProps): import("react").JSX.Element;
