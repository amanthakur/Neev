import type { ComponentProps, ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "link";
/** Heights 24, 30, 36, 44 and 52px. The icon sizes are square, for icon-only buttons. */
export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl" | "icon-xs" | "icon-sm" | "icon" | "icon-lg" | "icon-xl";
type Common = {
    /** primary: the main action, a dark fill. secondary: everything else. ghost: quiet toolbar actions. danger: cannot be undone. */
    variant?: ButtonVariant;
    /** Leave it out inside a ButtonGroup or ActionBar that has a size, so the button takes the group's. */
    size?: ButtonSize;
    /** An icon before the label. */
    icon?: IconSource;
    /** An icon after the label. */
    iconEnd?: IconSource;
    /** Shows a spinner, ignores presses and tells screen readers it is busy. The button keeps the keyboard focus. */
    loading?: boolean;
    /** Says it worked, in place of the label for a second or two, like “Saved”. Keep it as short as the label. See useDone. */
    done?: ReactNode;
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
