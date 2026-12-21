import { type ReactNode } from "react";
export type SheetDetent = "medium" | "large";
export type SheetProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    description?: ReactNode;
    /** The heights it can rest at. Medium is about half the screen; large nearly fills it. */
    detents?: SheetDetent[];
    defaultDetent?: SheetDetent;
    /** Called when it settles at a new height. */
    onDetentChange?: (detent: SheetDetent) => void;
    children?: ReactNode;
    className?: string;
};
export declare function Sheet({ open, onOpenChange, title, description, detents, defaultDetent, onDetentChange, children, className }: SheetProps): import("react").JSX.Element;
