import { type ComponentProps } from "react";
/** Light, dark or follow the device. Works best inside <ThemeProvider>. */
export declare function ThemeToggle({ showLabels, className, ...props }: ComponentProps<"div"> & {
    showLabels?: boolean;
}): import("react").JSX.Element;
