import type { ComponentProps, ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
/** A grey shape for content that is still loading. Hidden from screen readers: put aria-busy on the
 *  region that is loading. The pulse stops for people who ask for less motion. */
export declare function Skeleton({ className, ...props }: ComponentProps<"div">): import("react").JSX.Element;
export type EmptyStateProps = Omit<ComponentProps<"div">, "title"> & {
    title: ReactNode;
    /** Why it is empty and what to do next. */
    description?: ReactNode;
    icon?: IconSource;
    /** A drawing in place of the icon, like a NeevCharacter. For a whole empty screen, not a small panel. */
    art?: ReactNode;
    /** Usually one primary Button. */
    action?: ReactNode;
    headingLevel?: 2 | 3 | 4;
    /** Shows a small strip of the Neev block print instead of the icon. For a whole empty screen, not a small panel. */
    print?: boolean;
};
/** What to show when there is nothing yet, or a search finds nothing. Lead with what people can do. */
export declare function EmptyState({ title, description, icon, art, action, headingLevel, print, className, ...props }: EmptyStateProps): import("react").JSX.Element;
