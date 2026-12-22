import type { ComponentProps } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type BadgeTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "outline" | "solid";
export type BadgeProps = ComponentProps<"span"> & {
    tone?: BadgeTone;
    icon?: IconSource;
    /** A small dot in the tone's colour before the text, for live states like "Online". */
    dot?: boolean;
    /** A small round picture before the text, like a person or a shop. */
    avatar?: string;
    /** Pill is round; rounded is a softer rectangle for denser tables. */
    shape?: "pill" | "rounded";
    size?: "sm" | "md" | "lg";
    /** A remove button after the text, named "Remove {text}". */
    onRemove?: () => void;
};
/** A short status or category. The words always say the state; colour only backs them up. */
export declare function Badge({ tone, icon, dot, avatar, shape, size, onRemove, className, children, ...props }: BadgeProps): import("react").JSX.Element;
