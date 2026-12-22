import type { ComponentProps } from "react";
import { type IconSource } from "../lib/icons.tsx";
/** Names a form control. Point `htmlFor` at the control's id. */
export declare function Label({ className, ...props }: ComponentProps<"label">): import("react").JSX.Element;
/** Heights 24, 28, 32, 40 and 48px, matching Button. */
export type ControlSize = "xs" | "sm" | "md" | "lg" | "xl";
export type InputProps = Omit<ComponentProps<"input">, "size"> & {
    /** An icon inside the field, at the start. */
    icon?: IconSource;
    size?: ControlSize;
};
/** A single-line text field. Set aria-invalid and show a message when the value is wrong. */
export declare function Input({ className, icon, size, type, ...props }: InputProps): import("react").JSX.Element;
/** A multi-line text field that grows with its content, then scrolls. */
export declare function Textarea({ className, ...props }: ComponentProps<"textarea">): import("react").JSX.Element;
export type SelectProps = Omit<ComponentProps<"select">, "size"> & {
    size?: ControlSize;
};
/** The browser's own select, styled. It is the most accessible choice and works best on phones.
 *  Put <option> elements inside. */
export declare function Select({ className, size, children, ...props }: SelectProps): import("react").JSX.Element;
