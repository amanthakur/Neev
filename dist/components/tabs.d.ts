import { type ComponentProps } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type TabsProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
    value?: string;
    defaultValue: string;
    onValueChange?: (value: string) => void;
    /** pill: a segmented control. line: an underline under the active tab. */
    variant?: "pill" | "line";
};
/** Switch between views of the same thing. Arrow keys move between tabs, Home and End jump to the ends. */
export declare function Tabs({ value, defaultValue, onValueChange, variant, className, ...props }: TabsProps): import("react").JSX.Element;
/** Holds the tabs. Give it an aria-label when no visible heading names it. The selection indicator
 *  slides to the chosen tab. */
export declare function TabsList({ className, children, ...props }: ComponentProps<"div">): import("react").JSX.Element;
export declare function TabsTrigger({ value, icon, className, children, ...props }: ComponentProps<"button"> & {
    value: string;
    icon?: IconSource;
}): import("react").JSX.Element;
/** The content for one tab. Only the open panel is rendered. */
export declare function TabsPanel({ value, className, ...props }: ComponentProps<"div"> & {
    value: string;
}): import("react").JSX.Element | null;
