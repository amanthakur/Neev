import type { ComponentProps } from "react";
import { type IconName } from "../lib/icons.tsx";
export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "outline" | "solid";
/** A short status or category. The words always say the state; colour only backs them up. */
export declare function Badge({ tone, icon, className, children, ...props }: ComponentProps<"span"> & {
    tone?: BadgeTone;
    icon?: IconName;
}): import("react").JSX.Element;
