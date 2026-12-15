import { type ReactNode } from "react";
export type PageProps = {
    children: ReactNode;
    /** A Banner above everything. */
    banner?: ReactNode;
    /** A panel beside the content, like details for the selected row. */
    aside?: ReactNode;
    /** Fluid for tables and dashboards, wide for settings, narrow for reading and single forms. */
    width?: "fluid" | "wide" | "narrow";
    className?: string;
};
/** The frame of one page's content: optional banner, the content at a width that suits it, and an
 *  optional side panel. Put it inside SidebarLayout's main area. */
export declare function Page({ children, banner, aside, width, className }: PageProps): import("react").JSX.Element;
export type PageHeaderProps = {
    title: ReactNode;
    /** Breadcrumbs above the title. */
    breadcrumbs?: ReactNode;
    description?: ReactNode;
    /** Buttons on the right: the main action last. */
    actions?: ReactNode;
    /** A row under the title, for search and filters. */
    bottomBar?: ReactNode;
    /** The page's main heading is h1; use 2 inside a page that already has one. */
    headingLevel?: 1 | 2;
    /** Cuts a long title to one line, with the full title in a tooltip. */
    truncate?: boolean;
    className?: string;
};
/** The top of a page: where you are, what the page is, and what you can do here. */
export declare function PageHeader({ title, breadcrumbs, description, actions, bottomBar, headingLevel, truncate, className }: PageHeaderProps): import("react").JSX.Element;
export type PanelProps = {
    title: ReactNode;
    children: ReactNode;
    /** A close button in the header. */
    onClose?: () => void;
    /** Lets people drag (or use the arrow keys on) the edge to change the width. */
    resizable?: boolean;
    defaultWidth?: number;
    minWidth?: number;
    maxWidth?: number;
    onWidthChange?: (width: number) => void;
    /** Buttons pinned to the bottom. */
    footer?: ReactNode;
    className?: string;
};
/** A side panel next to the page content, for details of the selected thing. Unlike a Drawer it
 *  doesn't cover the page, so people can compare and keep working. On small screens it fills the
 *  width under the content. */
export declare function Panel({ title, children, onClose, resizable, defaultWidth, minWidth, maxWidth, onWidthChange, footer, className }: PanelProps): import("react").JSX.Element;
