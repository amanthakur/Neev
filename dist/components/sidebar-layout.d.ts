import { type ComponentProps, type ElementType, type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
type SidebarState = {
    drawer: boolean;
    setDrawer: (v: boolean) => void;
    collapsed: boolean;
    setCollapsed: (v: boolean) => void;
};
export declare function useSidebar(): SidebarState;
/** The app shell: a sidebar and a main area. Below 900px the sidebar becomes a drawer opened by
 *  <SidebarTrigger />. On wider screens the same button folds it into a rail of icons. */
export declare function SidebarLayout({ defaultCollapsed, className, ...props }: ComponentProps<"div"> & {
    defaultCollapsed?: boolean;
}): import("react").JSX.Element;
/** The sidebar. Its content shows in a fixed column on desktop and in a drawer on phones. */
export declare function Sidebar({ label: labelProp, className, children }: {
    label?: string;
    className?: string;
    children: ReactNode;
}): import("react").JSX.Element;
export declare function SidebarHeader({ className, ...props }: ComponentProps<"div">): import("react").JSX.Element;
export declare function SidebarNav({ label: labelProp, className, ...props }: ComponentProps<"nav"> & {
    label?: string;
}): import("react").JSX.Element;
/** A small heading between groups of links. Hidden while the sidebar is a rail. */
export declare function SidebarGroupLabel({ className, ...props }: ComponentProps<"p">): import("react").JSX.Element;
export type SidebarItemProps = Omit<ComponentProps<"a">, "children"> & {
    icon?: IconSource;
    /** Marks the current page (aria-current="page"). */
    active?: boolean;
    /** A count on the right. */
    end?: ReactNode;
    /** Your router's link component, for example Next.js Link. Defaults to <a>. */
    as?: ElementType;
    children: ReactNode;
};
/** One link in the sidebar. On the rail only the icon shows; the name stays for screen readers and as a tooltip. */
export declare function SidebarItem({ icon, active, end, as: Comp, className, children, ...props }: SidebarItemProps): import("react").JSX.Element;
export declare function SidebarFooter({ className, ...props }: ComponentProps<"div">): import("react").JSX.Element;
/** Opens the drawer on phones and folds the sidebar into a rail on desktop. */
export declare function SidebarTrigger({ className, ...props }: ComponentProps<"button">): import("react").JSX.Element;
/** The main area beside the sidebar. */
export declare function SidebarInset({ className, ...props }: ComponentProps<"div">): import("react").JSX.Element;
/** The sticky bar at the top of the main area. It blurs what scrolls under it, and turns solid for
 *  people who ask for less transparency. */
export declare function TopBar({ className, ...props }: ComponentProps<"header">): import("react").JSX.Element;
/** The page title, as the page's h1, with an optional line under it. */
export declare function TopBarTitle({ description, className, children, ...props }: ComponentProps<"div"> & {
    description?: ReactNode;
}): import("react").JSX.Element;
export declare function TopBarActions({ className, ...props }: ComponentProps<"div">): import("react").JSX.Element;
export {};
