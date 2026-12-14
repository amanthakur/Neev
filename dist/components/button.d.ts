import type { ComponentProps, ReactNode } from "react";
import { type IconName } from "../lib/icons.tsx";
export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "link";
export type ButtonSize = "sm" | "md" | "lg" | "icon" | "icon-sm";
type Common = {
    /** primary: the main action, a dark fill. secondary: everything else. ghost: quiet toolbar actions. danger: cannot be undone. */
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** An icon before the label. */
    icon?: IconName;
    /** An icon after the label. */
    iconEnd?: IconName;
    /** Shows a spinner, disables the button and tells screen readers it is busy. */
    loading?: boolean;
    children?: ReactNode;
};
export type ButtonProps = Common & ComponentProps<"button"> & {
    href?: undefined;
};
export type ButtonLinkProps = Common & ComponentProps<"a"> & {
    href: string;
};
/** A button, or a link styled as one when you pass `href`. Icon-only buttons need an aria-label. */
export declare function Button(props: ButtonProps | ButtonLinkProps): import("react").JSX.Element;
export {};
