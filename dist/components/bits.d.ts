import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type CounterLabelProps = {
    count: number;
    /** Above this, shows "99+". */
    max?: number;
    /** accent for the count people should act on, like unread. */
    tone?: "neutral" | "accent";
    /** What the number counts, said after it: "open issues" reads as "12 open issues". */
    label?: string;
    /** Hide the counter when the count is 0. */
    hideZero?: boolean;
    className?: string;
};
/** A small count next to a tab, a nav item or a button. */
export declare function CounterLabel({ count, max, tone, label, hideZero, className }: CounterLabelProps): import("react").JSX.Element | null;
export type KeybindingHintProps = {
    /** Keys joined with +, like "Mod+K" or "Shift+Enter". Mod is ⌘ on Apple devices and Ctrl elsewhere.
     *  Separate a sequence with a space: "G I". */
    keys: string;
    size?: "sm" | "md";
    className?: string;
};
/** Shows a keyboard shortcut. Say it in words too where people need it; this is a hint. */
export declare function KeybindingHint({ keys, size, className }: KeybindingHintProps): import("react").JSX.Element;
/** "3 minutes ago", "in 2 days". */
export declare function formatRelative(date: Date, now?: Date, locale?: string): string;
export type RelativeTimeProps = {
    date: Date | string | number;
    /** After this many days, show the date instead: "12 Mar 2026". Leave out to always be relative. */
    switchAfterDays?: number;
    locale?: string;
    className?: string;
};
/** A time that reads as "3 hours ago" and keeps itself current. The exact date and time are in its
 *  title and its datetime attribute. */
export declare function RelativeTime({ date, switchAfterDays, locale, className }: RelativeTimeProps): import("react").JSX.Element;
export type CopyButtonProps = {
    /** The text that goes to the clipboard. */
    value: string;
    /** Names the button, like "Copy link". */
    label?: string;
    /** Show only the icon. The label is still said and shown as a tooltip. */
    iconOnly?: boolean;
    size?: "xs" | "sm" | "md" | "lg";
    variant?: "secondary" | "ghost";
    onCopy?: () => void;
    className?: string;
};
/** Copies a value and confirms it with a tick and “Copied”, said to screen readers too. */
export declare function CopyButton({ value, label: labelProp, iconOnly, size, variant, onCopy, className }: CopyButtonProps): import("react").JSX.Element;
export type TruncateProps = {
    children: ReactNode;
    /** The full text, shown on hover. Screen readers always read the whole text. */
    title: string;
    /** The widest it gets before cutting, like 12rem or 200. */
    maxWidth?: number | string;
    /** Cut after this many lines instead of one. */
    lines?: number;
    /** Sit inside a line of text. */
    inline?: boolean;
    className?: string;
};
/** Cuts long text with an ellipsis, like a branch name or a file path, and keeps the full text in
 *  the title. Use it only where the start of the text is enough to recognise it. */
export declare function Truncate({ children, title, maxWidth, lines, inline, className }: TruncateProps): import("react").JSX.Element;
export type DetailsProps = {
    summary: ReactNode;
    children: ReactNode;
    defaultOpen?: boolean;
    /** Details with the same name form an accordion: opening one closes the others. */
    name?: string;
    /** default has an edge; plain is just the line of text. */
    appearance?: "default" | "plain";
    onToggle?: (open: boolean) => void;
    className?: string;
};
/** A section people open when they need it: advanced settings, a long explanation, an answer in
 *  an FAQ. Built on the browser's <details>, so it works before scripts load and find-in-page
 *  opens it. */
export declare function Details({ summary, children, defaultOpen, name, appearance, onToggle, className }: DetailsProps): import("react").JSX.Element;
export type ConfirmOptions = {
    title: string;
    /** What will happen, in one or two sentences. */
    description?: ReactNode;
    /** Name the action: “Delete 3 orders”, not “OK”. */
    confirmLabel?: string;
    cancelLabel?: string;
    /** danger for things that can't be undone. */
    tone?: "default" | "danger";
};
export type ConfirmationDialogProps = ConfirmOptions & {
    open: boolean;
    /** Called with true for confirm and false for cancel, Escape or a click outside. */
    onClose: (confirmed: boolean) => void;
    children?: ReactNode;
};
/** A short dialog that asks people to confirm one action. Focus starts on Cancel, so Enter never
 *  deletes anything by accident. */
export declare function ConfirmationDialog({ open, onClose, title, description, confirmLabel: confirmLabelProp, cancelLabel: cancelLabelProp, tone, children }: ConfirmationDialogProps): import("react").JSX.Element;
/** Ask before an action from anywhere in your code: `if (await confirm({ title: "Delete order?" }))`.
 *  Render the returned element once in the component. */
export declare function useConfirm(): [(options: ConfirmOptions) => Promise<boolean>, ReactNode];
export type UnderlineNavItem = {
    label: string;
    href?: string;
    icon?: IconSource;
    /** A count after the label. */
    counter?: number;
    current?: boolean;
    onClick?: () => void;
};
export type UnderlineNavProps = {
    items: UnderlineNavItem[];
    /** Names the navigation, like "Repository". */
    label: string;
    className?: string;
};
/** Links across the top of a page, with a line under the current one. What doesn't fit moves into
 *  a More menu; the current page always stays in view. For switching panels on one page, use Tabs. */
export declare function UnderlineNav({ items, label, className }: UnderlineNavProps): import("react").JSX.Element;
