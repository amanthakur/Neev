import { type ReactNode } from "react";
export type ToastTone = "neutral" | "success" | "error" | "warning" | "info";
export type ToastOptions = {
    description?: ReactNode;
    tone?: ToastTone;
    /** One button in the toast, like "Undo". */
    action?: {
        label: string;
        onClick: () => void;
    };
    /** Up to two buttons, for flags that need a choice: "View order", "Dismiss". */
    actions?: {
        label: string;
        onClick: () => void;
    }[];
    /** Bold fills the toast with its tone, for the few messages people must not miss. */
    appearance?: "subtle" | "bold";
    /** Milliseconds before it goes. Errors stay twice as long. Pass Infinity to keep it until closed. */
    duration?: number;
};
declare function push(title: ReactNode, options?: ToastOptions): number;
/** Shows a brief message in the corner. Name it after what just happened: "Order created".
 *  Put one <Toaster /> in your layout. */
export declare const toast: typeof push & {
    success: (title: ReactNode, o?: ToastOptions) => number;
    error: (title: ReactNode, o?: ToastOptions) => number;
    warning: (title: ReactNode, o?: ToastOptions) => number;
    info: (title: ReactNode, o?: ToastOptions) => number;
    dismiss: (id?: number) => void;
};
/** Where toasts appear. Messages are read out by screen readers politely, without interrupting.
 *  Timers pause while the pointer or keyboard focus is on a toast. */
export declare function Toaster({ position, className }: {
    position?: "bottom-right" | "bottom-center" | "top-right" | "top-center";
    className?: string;
}): import("react").JSX.Element;
export {};
