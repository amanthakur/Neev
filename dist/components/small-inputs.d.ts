import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type CodeInputProps = {
    /** How many characters, usually 4 or 6. */
    length?: number;
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    /** Called once every box is filled. */
    onComplete?: (value: string) => void;
    /** Digits only, or letters and digits. */
    type?: "number" | "text";
    /** Names the code, like "Verification code". */
    label: string;
    invalid?: boolean;
    disabled?: boolean;
    autoFocus?: boolean;
    className?: string;
};
/** Boxes for a one-time code from a text or email. Typing moves to the next box, Backspace goes
 *  back, and pasting the whole code fills every box. Phones offer the code from the message. */
export declare function CodeInput({ length, value, defaultValue, onChange, onComplete, type, label, invalid, disabled, autoFocus, className }: CodeInputProps): import("react").JSX.Element;
export type RatingProps = {
    value?: number;
    defaultValue?: number;
    onChange?: (value: number) => void;
    max?: number;
    /** Shows the rating without letting people change it. Halves are drawn. */
    readOnly?: boolean;
    /** Names it, like "Product rating". */
    label: string;
    size?: "sm" | "md" | "lg";
    className?: string;
};
/** Stars for a score out of five: shown read-only for reviews, or as a choice when people rate
 *  something. As a choice it is a radio group, so arrow keys move between stars. */
export declare function Rating({ value, defaultValue, onChange, max, readOnly, label, size, className }: RatingProps): import("react").JSX.Element;
export type ContextMenuItem = {
    label: string;
    icon?: IconSource;
    shortcut?: string;
    onSelect: () => void;
    danger?: boolean;
    disabled?: boolean;
} | "separator";
export type ContextMenuProps = {
    items: ContextMenuItem[];
    /** The area that gets the menu. It should be focusable, so keyboard users can open the menu too. */
    children: ReactNode;
    /** Names the menu, like "Order actions". */
    label: string;
    className?: string;
};
/** A menu that opens where people right-click, or with Shift+F10 or the Menu key. Use it as a
 *  shortcut for actions that are also available elsewhere; people don't expect it on the web. */
export declare function ContextMenu({ items, children, label, className }: ContextMenuProps): import("react").JSX.Element;
export type BadgeGroupProps = {
    /** The short tag inside, like "New" or "v2.0". */
    badge: ReactNode;
    /** The message after it. */
    children: ReactNode;
    tone?: "accent" | "neutral" | "success" | "warning" | "danger" | "info";
    /** Makes it a link, with an arrow. */
    href?: string;
    onClick?: () => void;
    /** Puts the badge after the message instead of before. */
    badgeEnd?: boolean;
    className?: string;
};
/** A short announcement with a tag, like “New · Search everything with ⌘K →”. Use one at a time,
 *  at the top of a page or above a heading. */
export declare function BadgeGroup({ badge, children, tone, href, onClick, badgeEnd, className }: BadgeGroupProps): import("react").JSX.Element;
