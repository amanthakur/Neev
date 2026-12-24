import type { ComponentProps } from "react";
import { cx } from "../lib/cx.ts";

/** The first link on a page. It shows when someone presses Tab, and takes them past the menu to the content.
 *  Give the content the same id: <main id="content" tabIndex={-1}>. */
export function SkipLink({ href = "#content", className, children = "Skip to content", ...props }: ComponentProps<"a">) {
  return (
    <a href={href} className={cx("nv-skip-link", className)} {...props}>
      {children}
    </a>
  );
}
