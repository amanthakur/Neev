import { type ReactElement, type ReactNode, type Ref, type RefObject } from "react";
import { type Align, type Side } from "../lib/hooks.ts";
export type PopupTriggerProps = {
    ref: (el: HTMLElement | null) => void;
    "aria-expanded": boolean;
    "aria-haspopup": "dialog";
    "aria-controls": string | undefined;
    onClick: () => void;
};
export type PopupProps = {
    /** Renders the control that opens it. Spread the props onto it: `(p) => <Button {...p}>Filter</Button>`. */
    trigger: (props: PopupTriggerProps) => ReactElement;
    /** What the popup holds. Pass a function to get a `close` callback. */
    children: ReactNode | ((close: () => void) => ReactNode);
    /** Names the popup for screen readers, like "Filters". */
    label: string;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    placement?: {
        side?: Side;
        align?: Align;
    };
    /** Moves focus to the first control inside when it opens. On by default; turn off for popups
     *  that only show information. */
    autoFocus?: boolean;
    /** A small arrow pointing at the trigger. */
    arrow?: boolean;
    className?: string;
};
/** A small panel next to the control that opened it, for filters, settings or details. People can
 *  still use the rest of the page. Escape or a press outside closes it, and focus returns to the
 *  control. For a choice of actions, use a DropdownMenu; for something people must answer, a Dialog. */
export declare function Popup({ trigger, children, label, open, defaultOpen, onOpenChange, placement, autoFocus, arrow, className }: PopupProps): import("react").JSX.Element;
export type InlineDialogProps = {
    /** The thing the dialog points at. It must be focusable, like a button or link. */
    children: ReactElement<{
        ref?: Ref<HTMLElement>;
        "aria-expanded"?: boolean;
        "aria-haspopup"?: string;
        "aria-controls"?: string;
        onClick?: () => void;
    }>;
    content: ReactNode;
    label: string;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    placement?: {
        side?: Side;
        align?: Align;
    };
    className?: string;
};
/** A popup with an arrow that explains the thing it points at, like a short how-to beside a
 *  setting. A Popup with a pointer and an easier API: wrap the control. */
export declare function InlineDialog({ children, content, label, open, defaultOpen, onOpenChange, placement, className }: InlineDialogProps): import("react").JSX.Element;
export type DrawerProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    description?: ReactNode;
    children: ReactNode;
    /** Buttons pinned to the bottom. */
    footer?: ReactNode;
    side?: "right" | "left" | "bottom";
    /** Width for side drawers, height for bottom ones. */
    size?: "sm" | "md" | "lg" | "full";
    className?: string;
};
/** A panel that slides in from an edge, over the page, for a task that needs more room than a
 *  popup but keeps people in context: order details, filters on a phone, a settings panel.
 *  Focus stays inside until it closes. */
export declare function Drawer({ open, onOpenChange, title, description, children, footer, side, size, className }: DrawerProps): import("react").JSX.Element;
export type SpotlightStep = {
    /** The element to highlight: a CSS selector or a ref. */
    target: string | RefObject<HTMLElement | null>;
    title: string;
    content: ReactNode;
    /** A picture above the title, like a small illustration. */
    image?: ReactNode;
};
export type SpotlightProps = {
    steps: SpotlightStep[];
    open: boolean;
    /** "done" after the last step, "skip" when people leave early. */
    onClose: (reason: "done" | "skip") => void;
    startAt?: number;
    className?: string;
};
/** A short tour that dims the page and lights up one thing at a time, with a card that explains it.
 *  Use it for two to five steps, once, after a real change. People can skip at any point. */
export declare function Spotlight({ steps, open, onClose, startAt, className }: SpotlightProps): import("react").JSX.Element;
