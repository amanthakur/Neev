import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx.ts";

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
export function Card({ elevation = "rest", interactive = false, highlight = false, plain, className, ...props }: CardProps) {
  return <div className={cx("nv-card", highlight && "nv-highlight", className)} data-theme={highlight ? "dark" : undefined} data-elevation={elevation} data-interactive={interactive || undefined} data-plain={plain || undefined} {...props} />;
}

/** Title, description and an optional action at the top right. */
export function CardHeader({
  title,
  description,
  action,
  level = 3,
  className,
  children,
  ...props
}: Omit<ComponentProps<"div">, "title"> & { title?: ReactNode; description?: ReactNode; action?: ReactNode; level?: 2 | 3 | 4 }) {
  const Heading = `h${level}` as "h3";
  return (
    <div className={cx("nv-card__header", className)} {...props}>
      <div className="nv-card__titles">
        {title && <Heading className="nv-card__title">{title}</Heading>}
        {description && <p className="nv-card__description">{description}</p>}
        {children}
      </div>
      {action && <div className="nv-card__action">{action}</div>}
    </div>
  );
}

export function CardBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("nv-card__body", className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("nv-card__footer", className)} {...props} />;
}
