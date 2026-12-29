import { type ComponentProps, type ReactNode } from "react";
export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
export type Presence = "online" | "busy" | "focus" | "offline";
export type AvatarStatus = "approved" | "declined" | "locked";
export type AvatarProps = {
    /** The person or thing it shows. Used for the image's alt text and the initials. */
    name: string;
    src?: string;
    size?: AvatarSize;
    /** Circles are people; squares are things: projects, teams, shops. */
    appearance?: "circle" | "square";
    /** Shows whether a person is around. Said to screen readers too. */
    presence?: Presence;
    /** A small badge for an outcome, like a review being approved. */
    status?: AvatarStatus;
    /** Makes the avatar a link. */
    href?: string;
    /** Makes the avatar a button. */
    onClick?: () => void;
    /** Hides it from screen readers when the name is already written next to it. */
    decorative?: boolean;
    className?: string;
};
/** Up to two letters from a name: "Meera Joshi" → "MJ", "Neev Studio" → "NS", "kabir" → "K". */
export declare function initials(name: string): string;
/** A picture of a person or thing, or their initials when there is no picture or it fails to load. */
export declare function Avatar({ name, src, size, appearance, presence, status, href, onClick, decorative, className }: AvatarProps): import("react").JSX.Element;
export type AvatarGroupProps = {
    people: {
        name: string;
        src?: string;
        href?: string;
        presence?: Presence;
    }[];
    size?: AvatarSize;
    /** How many to show before "+N". */
    max?: number;
    /** Stack overlaps them to save space; grid lays them out in rows. */
    appearance?: "stack" | "grid";
    /** Names the group, like "Order watchers". */
    label?: string;
    className?: string;
};
/** Several avatars together: who is on a team, watching an order, or editing now. */
export declare function AvatarGroup({ people, size, max, appearance, label: labelProp, className }: AvatarGroupProps): import("react").JSX.Element;
export type ImageProps = Omit<ComponentProps<"img">, "alt"> & {
    /** Say what matters in the picture. Use "" only for pure decoration. */
    alt: string;
    /** A different picture for the dark theme, like a screenshot of the app in dark mode. */
    srcDark?: string;
    radius?: "0" | "sm" | "md" | "lg" | "xl" | "2xl";
    /** Keeps the shape while loading, like "16 / 9" or "1". */
    aspectRatio?: string;
    /** Covers the box (cropping) or fits inside it. */
    fit?: "cover" | "contain";
};
/** A picture that loads lazily, keeps its shape while loading, shows a quiet placeholder if it
 *  fails, and can swap for a dark-theme version. */
export declare function Image({ alt, src, srcDark, radius, aspectRatio, fit, className, style, onError, ...props }: ImageProps): import("react").JSX.Element;
export type TileProps = Omit<ComponentProps<"span">, "children"> & {
    /** An icon, an emoji or a small image. */
    children: ReactNode;
    size?: "xs" | "sm" | "md" | "lg" | "xl";
    background?: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "inverse" | "none";
    /** Adds a hairline, for tiles on a matching background. */
    border?: boolean;
    /** Says what the tile shows. Leave out when text next to it says the same. */
    label?: string;
};
/** A rounded square holding an icon, emoji or logo: app icons, categories, file types. */
export declare function Tile({ children, size, background, border, label, className, ...props }: TileProps): import("react").JSX.Element;
export declare const objectTypes: {
    readonly order: {
        readonly icon: "bag";
        readonly tone: "accent";
    };
    readonly invoice: {
        readonly icon: "doc";
        readonly tone: "info";
    };
    readonly product: {
        readonly icon: "box";
        readonly tone: "warning";
    };
    readonly customer: {
        readonly icon: "user";
        readonly tone: "success";
    };
    readonly task: {
        readonly icon: "check";
        readonly tone: "info";
    };
    readonly issue: {
        readonly icon: "alert-circle";
        readonly tone: "danger";
    };
    readonly page: {
        readonly icon: "book";
        readonly tone: "info";
    };
    readonly report: {
        readonly icon: "chart";
        readonly tone: "accent";
    };
    readonly folder: {
        readonly icon: "folder";
        readonly tone: "warning";
    };
    readonly message: {
        readonly icon: "chat";
        readonly tone: "success";
    };
    readonly image: {
        readonly icon: "image";
        readonly tone: "danger";
    };
    readonly link: {
        readonly icon: "link";
        readonly tone: "neutral";
    };
};
export type ObjectType = keyof typeof objectTypes;
/** A small, coloured mark for a kind of thing (an order, an invoice, a product) so people can tell
 *  types apart in mixed lists and search results. The colour helps; the shape and the label say it. */
export declare function ObjectIcon({ type, size, label, className }: {
    type: ObjectType;
    size?: TileProps["size"];
    label?: string;
    className?: string;
}): import("react").JSX.Element;
