import { type ComponentProps, type ReactNode } from "react";
import { type Align } from "../lib/hooks.ts";
import { type IconSource } from "../lib/icons.tsx";
import { type ButtonProps } from "./button.tsx";
/** A list of actions behind a button. Follows the WAI-ARIA menu button pattern: arrow keys, Home and End
 *  move between items, typing a letter jumps to an item, Escape closes and returns focus. */
export declare function DropdownMenu({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
/** A Button that opens the menu. Takes every Button prop; icon-only triggers need an aria-label. */
export declare function DropdownMenuTrigger({ onClick, onKeyDown, ...props }: ButtonProps): import("react").JSX.Element;
export type DropdownMenuContentProps = ComponentProps<"div"> & {
    align?: Align;
    side?: "top" | "bottom";
    label?: string;
};
/** The menu itself. It opens in the browser's top layer, so table and card edges never clip it. */
export declare function DropdownMenuContent({ align, side, label, className, style, children, ...props }: DropdownMenuContentProps): import("react").JSX.Element;
type ItemProps = Omit<ComponentProps<"div">, "onSelect"> & {
    /** Runs when the item is chosen by click, Enter or Space. The menu then closes. */
    onSelect?: () => void;
    icon?: IconSource;
    /** A shortcut hint on the right. Visual only: wire up the shortcut yourself. */
    shortcut?: string;
    tone?: "default" | "danger";
    disabled?: boolean;
};
export declare function DropdownMenuItem({ onSelect, icon, shortcut, tone, disabled, className, children, ...props }: ItemProps): import("react").JSX.Element;
/** An item that stays checked or unchecked, like "Show archived". The menu stays open. */
export declare function DropdownMenuCheckboxItem({ checked, onCheckedChange, disabled, className, children, ...props }: Omit<ComponentProps<"div">, "onChange"> & {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    disabled?: boolean;
}): import("react").JSX.Element;
export type DropdownMenuRadioGroupProps<T extends string> = {
    /** What is being chosen, like "Theme". */
    label: string;
    value: T | undefined;
    onValueChange: (value: T) => void;
    options: {
        value: T;
        label: string;
        icon?: IconSource;
    }[];
    /** "row" puts two to four short choices side by side. */
    layout?: "list" | "row";
    className?: string;
};
/** One choice out of a few, inside a menu. The menu stays open, so people see what they picked. */
export declare function DropdownMenuRadioGroup<T extends string>({ label, value, onValueChange, options, layout, className }: DropdownMenuRadioGroupProps<T>): import("react").JSX.Element;
export declare function DropdownMenuLabel({ className, ...props }: ComponentProps<"div">): import("react").JSX.Element;
export declare function DropdownMenuSeparator({ className, ...props }: ComponentProps<"div">): import("react").JSX.Element;
export {};
