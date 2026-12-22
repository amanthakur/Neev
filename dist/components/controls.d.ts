import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
import type { ControlSize } from "./field.tsx";
export type CloseButtonProps = {
    onClick: () => void;
    /** Say what closes: “Close dialog”, “Dismiss message”. */
    label?: string;
    size?: "xs" | "sm" | "md";
    className?: string;
};
/** The ✕ that closes a panel, dialog or message, with a name screen readers can say. */
export declare function CloseButton({ onClick, label, size, className }: CloseButtonProps): import("react").JSX.Element;
export type SearchFieldProps = {
    value: string;
    onChange: (value: string) => void;
    /** Called on Enter. */
    onSubmit?: (value: string) => void;
    /** Names the field: “Search orders”. */
    label: string;
    placeholder?: string;
    /** A key that focuses the field from anywhere, like "/" or "Mod+K". Shown as a hint. */
    shortcut?: string;
    /** Shows a spinner while results load. */
    loading?: boolean;
    size?: ControlSize;
    className?: string;
};
/** A search box with a clear button, an optional keyboard shortcut, and a loading state. Escape
 *  clears it. */
export declare function SearchField({ value, onChange, onSubmit, label, placeholder, shortcut, loading, size, className }: SearchFieldProps): import("react").JSX.Element;
export type NumberFieldProps = {
    value?: number | null;
    defaultValue?: number | null;
    onValueChange?: (value: number | null) => void;
    min?: number;
    max?: number;
    step?: number;
    /** Shown after the number and said with it: "kg", "%", "pieces". */
    unit?: string;
    id?: string;
    "aria-label"?: string;
    "aria-describedby"?: string;
    size?: ControlSize;
    disabled?: boolean;
    invalid?: boolean;
    className?: string;
};
/** A number with − and + buttons. Arrow keys step, Page Up and Down step by ten, Home and End jump to
 *  the limits. People can also type the number. */
export declare function NumberField({ value, defaultValue, onValueChange, min, max, step, unit, size, disabled, invalid, className, ...aria }: NumberFieldProps): import("react").JSX.Element;
export type MeterProps = {
    /** What is measured: “Storage”, “Password strength”. */
    label: string;
    value: number;
    min?: number;
    max?: number;
    /** Below this, the value is low. */
    low?: number;
    /** Above this, the value is high. */
    high?: number;
    /** Whether high values are good (like battery) or bad (like storage used). */
    goodWhen?: "high" | "low";
    /** The value in words, like “42 of 50 GB”. Shown and said. */
    valueText?: string;
    className?: string;
};
/** A measurement inside a known range, like storage used or a password's strength. For the progress of
 *  a task, use ProgressBar. */
export declare function Meter({ label, value, min, max, low, high, goodWhen, valueText, className }: MeterProps): import("react").JSX.Element;
export type ChipOption = {
    value: string;
    label: string;
    icon?: IconSource;
    count?: number;
};
export type ChipGroupProps = {
    options: ChipOption[];
    /** Names the group: “Filter by status”. */
    label: string;
    value?: string[];
    defaultValue?: string[];
    onValueChange?: (value: string[]) => void;
    /** Allow several at once. With false, picking one turns the others off. */
    multiple?: boolean;
    className?: string;
};
/** Small toggles in a row, for filters and quick choices. A chosen chip shows a tick, so the state
 *  isn't shown by colour alone. */
export declare function ChipGroup({ options, label, value, defaultValue, onValueChange, multiple, className }: ChipGroupProps): import("react").JSX.Element;
export type ColorPickerProps = {
    value: string;
    onChange: (hex: string) => void;
    /** Names the colour: “Brand colour”. */
    label: string;
    /** Preset colours to pick from, as hex, with optional names. */
    swatches?: (string | {
        hex: string;
        name: string;
    })[];
    className?: string;
};
/** A swatch that opens preset colours, a hex field and the system colour picker. */
export declare function ColorPicker({ value, onChange, label, swatches, className }: ColorPickerProps): import("react").JSX.Element;
export type CarouselProps = {
    /** Each child is one slide. */
    children: ReactNode;
    /** Names the carousel: “Featured products”. */
    label: string;
    /** How many slides show at once on wide screens. Phones show one and a peek of the next. */
    perView?: number;
    className?: string;
};
/** Slides people move through with buttons, dots, swipe or the arrow keys. It never moves by itself,
 *  so nobody loses what they were reading. */
export declare function Carousel({ children, label, perView, className }: CarouselProps): import("react").JSX.Element;
