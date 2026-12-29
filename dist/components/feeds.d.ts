import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type ActivityItem = {
    id: string;
    /** Who did it. Leave out for things the system did, and give an icon instead. */
    actor?: {
        name: string;
        src?: string;
    };
    icon?: IconSource;
    /** What happened, after the name: “shipped order #1042”. */
    action: ReactNode;
    /** When. Use a <time dateTime> element. */
    time: ReactNode;
    /** More detail under the line: a quote, a file, a change. */
    content?: ReactNode;
    unread?: boolean;
};
export type ActivityFeedProps = {
    items: ActivityItem[];
    /** Names the list, like "Order activity". */
    label: string;
    /** Draws a line joining the events, like a timeline. */
    connected?: boolean;
    className?: string;
};
/** What happened, newest first: who did what, and when. Use it on an order, a customer or a
 *  project to show its history. */
export declare function ActivityFeed({ items, label, connected, className }: ActivityFeedProps): import("react").JSX.Element;
export type NotificationItem = {
    id: string;
    title: ReactNode;
    body?: ReactNode;
    time: ReactNode;
    unread?: boolean;
    /** A person, for things people did. */
    actor?: {
        name: string;
        src?: string;
    };
    /** An icon, for things the system did. */
    icon?: IconSource;
    tone?: "neutral" | "accent" | "success" | "warning" | "danger" | "info";
    /** Where the notification leads. */
    href?: string;
    onClick?: () => void;
};
export type NotificationListProps = {
    items: NotificationItem[];
    onMarkAllRead?: () => void;
    /** Called when a notification is opened, to mark it read. */
    onOpen?: (id: string) => void;
    title?: string;
    /** Shown when there are none. */
    empty?: ReactNode;
    /** Shown under the list, like a link to all notifications. */
    footer?: ReactNode;
    className?: string;
};
/** A list of notifications with unread ones marked, usually inside a Popup from a bell button. */
export declare function NotificationList({ items, onMarkAllRead, onOpen, title: titleProp, empty: emptyProp, footer, className }: NotificationListProps): import("react").JSX.Element;
