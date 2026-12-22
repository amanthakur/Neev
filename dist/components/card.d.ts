import type { ComponentProps, ReactNode } from "react";
export type CardProps = ComponentProps<"div"> & {
    /** rest: on the page. raised: selected or pressable. flat: a hairline, for cards inside cards. */
    elevation?: "rest" | "raised" | "flat";
    /** Lifts one step on hover. Use only when the whole card is a link or button. */
    interactive?: boolean;
    /** The deep purple card with the block print in its corner. One on a screen, for what matters most. */
    highlight?: boolean;
};
/** A surface for one group of content. A soft shadow draws its edge, so it needs no outline. */
export declare function Card({ elevation, interactive, highlight, className, ...props }: CardProps): import("react").JSX.Element;
/** Title, description and an optional action at the top right. */
export declare function CardHeader({ title, description, action, level, className, children, ...props }: Omit<ComponentProps<"div">, "title"> & {
    title?: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
    level?: 2 | 3 | 4;
}): import("react").JSX.Element;
export declare function CardBody({ className, ...props }: ComponentProps<"div">): import("react").JSX.Element;
export declare function CardFooter({ className, ...props }: ComponentProps<"div">): import("react").JSX.Element;
