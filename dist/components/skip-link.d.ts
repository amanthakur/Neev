import type { ComponentProps } from "react";
/** The first link on a page. It shows when someone presses Tab, and takes them past the menu to the content.
 *  Give the content the same id: <main id="content" tabIndex={-1}>. */
export declare function SkipLink({ href, className, children, ...props }: ComponentProps<"a">): import("react").JSX.Element;
