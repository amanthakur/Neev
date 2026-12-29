import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type CommandItem = {
    id: string;
    label: string;
    description?: string;
    icon?: IconSource;
    /** Keys shown at the end, like ["⌘", "N"]. They are hints; wire the shortcut yourself. */
    shortcut?: string[];
    /** Extra words that should find this item, like "invoice bill" for "Create invoice". */
    keywords?: string;
    onSelect: () => void;
    disabled?: boolean;
};
export type CommandGroup = {
    title?: string;
    items: CommandItem[];
};
export type CommandMenuProps = {
    groups: CommandGroup[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Opens the menu with ⌘ or Ctrl and this key. Set false to wire it yourself. */
    hotkey?: string | false;
    placeholder?: string;
    /** Names the dialog. */
    label?: string;
    /** Shown when nothing matches. */
    empty?: (query: string) => ReactNode;
    /** Leaves filtering to you, for server search. Called as people type. */
    onSearch?: (query: string) => void;
    className?: string;
};
/** A search box for every action and page in the app, opened with ⌘K or Ctrl+K. People type a few
 *  letters, move with the arrow keys and press Enter. It is the fastest way around for people who
 *  know what they want; menus and buttons stay for everyone else. */
export declare function CommandMenu({ groups, open, onOpenChange, hotkey, placeholder: placeholderProp, label: labelProp, empty: emptyProp, onSearch, className, }: CommandMenuProps): import("react").JSX.Element;
