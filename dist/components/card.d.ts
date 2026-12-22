import type { ComponentProps, ReactNode } from "react";
export type CardProps = ComponentProps<"div"> & {
    /** rest: on the page. raised: selected or pressable. flat: a hairline, for cards inside cards. */
    elevation?: "rest" | "raised" | "flat";
    /** Lifts one step on hover. Use only when the whole card is a link or button. */
    interactive?: boolean;
    /** A near-black card. One on a screen at most, for what matters most. */
    highlight?: boolean;
    /** No box: a heading and its content straight on the page. Space keeps groups apart. */
    plain?: boolean;
};
/** A surface for one group of content. A hairline draws its edge. */
export declare function Card({ elevation, interactive, highlight, plain, className, ...props }: CardProps): import("react").JSX.Element;
/** Title, description and an optional action at the top right. */
export declare function CardHeader({ title, description, action, level, className, children, ...props }: Omit<ComponentProps<"div">, "title"> & {
    title?: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
    level?: 2 | 3 | 4;
}): import("react").JSX.Element;
export declare function CardBody({ className, ...props }: ComponentProps<"div">): import("react").JSX.Element;
export declare function CardFooter({ className, ...props }: ComponentProps<"div">): import("react").JSX.Element;
