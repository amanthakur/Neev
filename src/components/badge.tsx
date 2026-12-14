import type { ComponentProps } from "react";
import { cx } from "../lib/cx.ts";
import { Icon, type IconName } from "../lib/icons.tsx";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "outline" | "solid";

/** A short status or category. The words always say the state; colour only backs them up. */
export function Badge({ tone = "neutral", icon, className, children, ...props }: ComponentProps<"span"> & { tone?: BadgeTone; icon?: IconName }) {
  return (
    <span className={cx("nv-badge", className)} data-tone={tone} {...props}>
      {icon && <Icon name={icon} />}
      {children}
    </span>
  );
}
