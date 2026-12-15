import { type ReactElement, type ReactNode } from "react";
import { type Align } from "../lib/hooks.ts";
export type TooltipProps = {
    /** Short hint text. Never the only copy of something important: touch screens cannot hover. */
    content: ReactNode;
    /** One focusable element, usually an icon button. */
    children: ReactElement<{
        "aria-describedby"?: string;
    }>;
    side?: "top" | "bottom";
    align?: Align;
    /** Milliseconds before it opens on hover. Keyboard focus opens it at once. */
    delay?: number;
    /** Set false when the tooltip repeats the control's own name, so screen readers don't say it twice. */
    describes?: boolean;
    className?: string;
};
/** A short hint on hover and keyboard focus. It describes the element it is attached to, so screen
 *  readers read it after the element's name. Escape hides it. */
export declare function Tooltip({ content, children, side, align, delay, describes, className }: TooltipProps): import("react").JSX.Element;
