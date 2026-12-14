import type { ComponentProps } from "react";
import { type IconName } from "../lib/icons.tsx";
/** Names a form control. Point `htmlFor` at the control's id. */
export declare function Label({ className, ...props }: ComponentProps<"label">): import("react").JSX.Element;
export type InputProps = ComponentProps<"input"> & {
    /** An icon inside the field, at the start. */
    icon?: IconName;
};
/** A single-line text field. Set aria-invalid and show a message when the value is wrong. */
export declare function Input({ className, icon, type, ...props }: InputProps): import("react").JSX.Element;
/** A multi-line text field that grows with its content, then scrolls. */
export declare function Textarea({ className, ...props }: ComponentProps<"textarea">): import("react").JSX.Element;
export type SelectProps = Omit<ComponentProps<"select">, "size"> & {
    size?: "sm" | "md";
};
/** The browser's own select, styled. It is the most accessible choice and works best on phones.
 *  Put <option> elements inside. */
export declare function Select({ className, size, children, ...props }: SelectProps): import("react").JSX.Element;
