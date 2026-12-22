import { BlockPrint } from "./block-print.tsx";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";

/** A grey shape for content that is still loading. Hidden from screen readers: put aria-busy on the
 *  region that is loading. The pulse stops for people who ask for less motion. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return <div aria-hidden="true" className={cx("nv-skeleton", className)} {...props} />;
}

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
export function EmptyState({ title, description, icon, art, action, headingLevel = 3, print = false, className, ...props }: EmptyStateProps) {
  const Heading = `h${headingLevel}` as "h3";
  return (
    <div className={cx("nv-empty", className)} {...props}>
      {art && <div className="nv-empty__art">{art}</div>}
      {print && !art && <BlockPrint className="nv-empty__print" columns={4} rows={1} />}
      {icon && !print && !art && (
        <span className="nv-empty__icon" aria-hidden="true">
          <Icon name={icon} />
        </span>
      )}
      <Heading className="nv-empty__title">{title}</Heading>
      {description && <p className="nv-empty__description">{description}</p>}
      {action && <div className="nv-empty__action">{action}</div>}
    </div>
  );
}
