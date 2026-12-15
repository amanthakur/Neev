import { type ComponentProps, type ReactNode } from "react";
import { type ButtonProps } from "./button.tsx";
export type DialogProps = {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children: ReactNode;
};
/** A modal window for a short task or a decision. Built on the browser's <dialog>, which keeps focus
 *  inside, closes on Escape and hides the rest of the page from screen readers. */
export declare function Dialog({ open, defaultOpen, onOpenChange, children }: DialogProps): import("react").JSX.Element;
/** A Button that opens the dialog. Takes every Button prop. */
export declare function DialogTrigger({ onClick, ...props }: ButtonProps): import("react").JSX.Element;
export type DialogContentProps = Omit<ComponentProps<"dialog">, "open" | "title"> & {
    title: ReactNode;
    description?: ReactNode;
    /** The close button in the corner. */
    showClose?: boolean;
    /** Width: sm 26rem, md 32rem, lg 42rem, xl 60rem. Full fills the screen, for editors and long forms. */
    size?: "sm" | "md" | "lg" | "xl" | "full";
    /** Warning and danger add an icon and colour to the title, for confirming risky actions. */
    appearance?: "default" | "warning" | "danger";
};
export declare function DialogContent({ title, description, showClose, size, appearance, className, children, ...props }: DialogContentProps): import("react").JSX.Element;
/** The row of buttons at the bottom. Primary action last, so it sits on the right. */
export declare function DialogFooter({ className, ...props }: ComponentProps<"div">): import("react").JSX.Element;
/** A Button that closes the dialog. */
export declare function DialogClose({ onClick, ...props }: ButtonProps): import("react").JSX.Element;
