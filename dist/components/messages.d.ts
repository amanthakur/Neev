import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type MessageTone = "info" | "success" | "warning" | "danger" | "discovery";
export type MessageAction = {
    label: string;
    href?: string;
    onClick?: () => void;
};
export type BannerProps = {
    /** Warning and danger are for problems that affect the whole product, like an outage.
     *  Announcement is for news, like planned maintenance. */
    tone?: "warning" | "danger" | "announcement";
    children: ReactNode;
    icon?: IconSource;
    action?: MessageAction;
    /** Only announcements can be dismissed; problems stay until they are fixed. */
    onDismiss?: () => void;
    className?: string;
};
/** A full-width message at the very top of the page, for something that affects everything people
 *  do: an outage, a billing problem, maintenance tonight. Only one at a time. */
export declare function Banner({ tone, children, icon, action, onDismiss, className }: BannerProps): import("react").JSX.Element;
export type SectionMessageProps = {
    tone?: MessageTone;
    title?: ReactNode;
    children?: ReactNode;
    icon?: IconSource;
    /** Links or buttons under the text: "Update payment", "Learn more". */
    actions?: MessageAction[];
    onDismiss?: () => void;
    className?: string;
};
/** A message about part of a page, shown in that part: a warning above a form, a tip in an
 *  empty list, a success note after an import. It stays until the situation changes. */
export declare function SectionMessage({ tone, title, children, icon, actions, onDismiss, className }: SectionMessageProps): import("react").JSX.Element;
export type InlineMessageProps = {
    tone?: MessageTone;
    /** A short summary shown next to the icon, like "2 problems". */
    title: string;
    /** More text, shown in a popup when people press the message. */
    children: ReactNode;
    /** A second line beside the title, lighter. */
    secondaryText?: string;
    className?: string;
};
/** A small message next to the thing it's about, like “2 problems” beside a table row. Pressing it
 *  opens the details. Use it where a section message would take too much room. */
export declare function InlineMessage({ tone, title, children, secondaryText, className }: InlineMessageProps): import("react").JSX.Element;
