import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
import { type ActionListItem } from "./action-list.tsx";
import type { ControlSize } from "./field.tsx";
import { Popup } from "./overlays.tsx";
export type SegmentedOption = {
    value: string;
    label: string;
    icon?: IconSource;
    disabled?: boolean;
};
export type SegmentedControlProps = {
    options: SegmentedOption[];
    /** Names the group, like "View". */
    label: string;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    size?: ControlSize;
    /** Show only icons. Each option's label is still said and shown as a tooltip. */
    iconOnly?: boolean;
    /** Stretch to the width of its container, with equal segments. */
    fullWidth?: boolean;
    className?: string;
};
/** Two to five options side by side, one chosen, that change how something is shown: List or
 *  Board, Day or Week. For moving between pages of content, use Tabs. */
export declare function SegmentedControl({ options, label, value, defaultValue, onValueChange, size, iconOnly, fullWidth, className }: SegmentedControlProps): import("react").JSX.Element;
export type SelectPanelItem = Pick<ActionListItem, "id" | "label" | "description" | "leading" | "disabled">;
export type SelectPanelProps = {
    items: SelectPanelItem[];
    /** The panel's title and the button's text, like "Labels". */
    title: string;
    selected: string[];
    onSelectedChange: (ids: string[]) => void;
    /** single picks one and closes. multiple keeps a draft until Apply. */
    selectionMode?: "single" | "multiple";
    /** Hint in the search box. */
    placeholder?: string;
    /** Shown when the search finds nothing. */
    empty?: (query: string) => ReactNode;
    /** Replace the button. Spread the props onto your own Button. */
    renderTrigger?: Parameters<typeof Popup>[0]["trigger"];
    className?: string;
};
/** A button that opens a searchable list to pick one or several items, like labels or people.
 *  With multiple, choices apply only when people press Apply, so a stray click changes nothing. */
export declare function SelectPanel({ items, title, selected, onSelectedChange, selectionMode, placeholder: placeholderProp, empty: emptyProp, renderTrigger, className }: SelectPanelProps): import("react").JSX.Element;
export type TokenInputProps = {
    /** The tokens so far. You own the list. */
    tokens: {
        id: string;
        label: string;
    }[];
    /** Called with trimmed text when people press Enter or type a comma. Return false to refuse it. */
    onAdd: (text: string) => boolean | void;
    onRemove: (id: string) => void;
    /** Names the field. Pair it with a visible Label through id, or pass aria-label. */
    id?: string;
    "aria-label"?: string;
    "aria-describedby"?: string;
    placeholder?: string;
    size?: ControlSize;
    disabled?: boolean;
    invalid?: boolean;
    className?: string;
};
/** A text field that turns what people type into removable tokens: email addresses, tags,
 *  keywords. Enter or a comma adds one; Backspace in an empty field removes the last. */
export declare function TokenInput({ tokens, onAdd, onRemove, id, placeholder, size, disabled, invalid, className, ...aria }: TokenInputProps): import("react").JSX.Element;
