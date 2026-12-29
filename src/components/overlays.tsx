"use client";

import {
  cloneElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useControllable, useFloating, useIsoLayoutEffect, useOutsidePress, type Align, type Side } from "../lib/hooks.ts";
import { Icon } from "../lib/icons.tsx";
import { Button } from "./button.tsx";
import { ProgressDots } from "./progress.tsx";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/* ---------- Popup ---------- */

export type PopupTriggerProps = {
  ref: (el: HTMLElement | null) => void;
  "aria-expanded": boolean;
  "aria-haspopup": "dialog";
  "aria-controls": string | undefined;
  onClick: () => void;
};

export type PopupProps = {
  /** Renders the control that opens it. Spread the props onto it: `(p) => <Button {...p}>Filter</Button>`. */
  trigger: (props: PopupTriggerProps) => ReactElement;
  /** What the popup holds. Pass a function to get a `close` callback. */
  children: ReactNode | ((close: () => void) => ReactNode);
  /** Names the popup for screen readers, like "Filters". */
  label: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: { side?: Side; align?: Align };
  /** Moves focus to the first control inside when it opens. On by default; turn off for popups
   *  that only show information. */
  autoFocus?: boolean;
  /** A small arrow pointing at the trigger. */
  arrow?: boolean;
  className?: string;
};

/** A small panel next to the control that opened it, for filters, settings or details. People can
 *  still use the rest of the page. Escape or a press outside closes it, and focus returns to the
 *  control. For a choice of actions, use a DropdownMenu; for something people must answer, a Dialog. */
export function Popup({ trigger, children, label, open, defaultOpen = false, onOpenChange, placement, autoFocus = true, arrow, className }: PopupProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  // The trigger reports its element through state, so render never touches a ref.
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const anchor = useMemo(() => ({ current: anchorEl }), [anchorEl]);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const pos = useFloating(isOpen, anchor, panel, { side: placement?.side ?? "bottom", align: placement?.align ?? "start", offset: arrow ? 10 : 6 });
  const close = () => setOpen(false);
  useOutsidePress(isOpen, [panel, anchor], close);
  const wasOpen = useRef(false);

  useIsoLayoutEffect(() => {
    if (isOpen) {
      const first = autoFocus ? panel.current?.querySelector<HTMLElement>(FOCUSABLE) : null;
      (first ?? panel.current)?.focus();
    } else if (wasOpen.current) {
      // Closing from inside (Escape, a close button) returns focus to the trigger. A press outside
      // leaves focus where people pressed.
      const active = document.activeElement;
      if (!active || active === document.body || panel.current?.contains(active)) anchor.current?.focus();
    }
    wasOpen.current = isOpen;
  }, [isOpen]);

  return (
    <>
      {trigger({
        ref: setAnchorEl,
        "aria-expanded": isOpen,
        "aria-haspopup": "dialog",
        "aria-controls": isOpen ? id : undefined,
        onClick: () => setOpen(!isOpen),
      })}
      <div
        ref={panel}
        id={id}
        role="dialog"
        aria-label={label}
        popover="manual"
        tabIndex={-1}
        className={cx("nv-popup", className)}
        data-side={pos.side}
        data-arrow={arrow ? "" : undefined}
        style={{ top: pos.top, left: pos.left }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            close();
          }
        }}
      >
        {isOpen && (typeof children === "function" ? children(close) : children)}
      </div>
    </>
  );
}

/* ---------- InlineDialog ---------- */

export type InlineDialogProps = {
  /** The thing the dialog points at. It must be focusable, like a button or link. */
  children: ReactElement<{ ref?: Ref<HTMLElement>; "aria-expanded"?: boolean; "aria-haspopup"?: string; "aria-controls"?: string; onClick?: () => void }>;
  content: ReactNode;
  label: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: { side?: Side; align?: Align };
  className?: string;
};

/** A popup with an arrow that explains the thing it points at, like a short how-to beside a
 *  setting. A Popup with a pointer and an easier API: wrap the control. */
export function InlineDialog({ children, content, label, open, defaultOpen, onOpenChange, placement = { side: "bottom", align: "center" }, className }: InlineDialogProps) {
  return (
    <Popup
      label={label}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      placement={placement}
      arrow
      autoFocus={false}
      className={cx("nv-inline-dialog", className)}
      trigger={(p) =>
        cloneElement(children, {
          ...p,
          onClick: () => {
            children.props.onClick?.();
            p.onClick();
          },
        })
      }
    >
      {content}
    </Popup>
  );
}

/* ---------- Drawer ---------- */

export type DrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  /** Buttons pinned to the bottom. */
  footer?: ReactNode;
  side?: "right" | "left" | "bottom";
  /** Width for side drawers, height for bottom ones. */
  size?: "sm" | "md" | "lg" | "full";
  className?: string;
};

/** A panel that slides in from an edge, over the page, for a task that needs more room than a
 *  popup but keeps people in context: order details, filters on a phone, a settings panel.
 *  Focus stays inside until it closes. */
export function Drawer({ open, onOpenChange, title, description, children, footer, side = "right", size = "md", className }: DrawerProps) {
  const tr = useLabels();
  const ref = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      returnTo.current = document.activeElement as HTMLElement | null;
      d.showModal();
    } else if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={cx("nv-drawer", className)}
      data-side={side}
      data-size={size}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClose={() => {
        onOpenChange(false);
        returnTo.current?.focus();
      }}
      onCancel={(e) => {
        e.preventDefault();
        onOpenChange(false);
      }}
      onClick={(e) => e.target === e.currentTarget && onOpenChange(false)}
    >
      {open && (
        <div className="nv-drawer__box">
          <div className="nv-drawer__head">
            <div className="nv-drawer__titles">
              <h2 id={titleId} className="nv-drawer__title">
                {title}
              </h2>
              {description && (
                <p id={descId} className="nv-drawer__description">
                  {description}
                </p>
              )}
            </div>
            <button type="button" className="nv-drawer__close" aria-label={tr("Close")} onClick={() => onOpenChange(false)}>
              <Icon name="close" />
            </button>
          </div>
          <div className="nv-drawer__body">{children}</div>
          {footer && <footer className="nv-drawer__foot">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

/* ---------- Spotlight ---------- */

export type SpotlightStep = {
  /** The element to highlight: a CSS selector or a ref. */
  target: string | RefObject<HTMLElement | null>;
  title: string;
  content: ReactNode;
  /** A picture above the title, like a small illustration. */
  image?: ReactNode;
};

export type SpotlightProps = {
  steps: SpotlightStep[];
  open: boolean;
  /** "done" after the last step, "skip" when people leave early. */
  onClose: (reason: "done" | "skip") => void;
  startAt?: number;
  className?: string;
};

type Rect = { top: number; left: number; width: number; height: number };

/** A short tour that dims the page and lights up one thing at a time, with a card that explains it.
 *  Use it for two to five steps, once, after a real change. People can skip at any point. */
export function Spotlight({ steps, open, onClose, startAt = 0, className }: SpotlightProps) {
  const tr = useLabels();
  const [index, setIndex] = useState(startAt);
  const [rect, setRect] = useState<Rect | null>(null);
  const [cardSize, setCardSize] = useState({ w: 320, h: 200 });
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const step = steps[index];

  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) setIndex(startAt);
  }
  // Open before the focus effect below runs, so focus lands on Next rather than the first button.
  useIsoLayoutEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);

  // Find the target, scroll it into view, and keep its box up to date.
  useIsoLayoutEffect(() => {
    if (!open || !step) return;
    const el = typeof step.target === "string" ? document.querySelector<HTMLElement>(step.target) : step.target.current;
    if (!el) {
      setRect(null);
      return;
    }
    el.scrollIntoView?.({ block: "center", inline: "nearest" });
    let frame = 0;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
      if (card.current) setCardSize({ w: card.current.offsetWidth, h: card.current.offsetHeight });
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
    };
  }, [open, index, step]);

  useIsoLayoutEffect(() => {
    if (open) card.current?.querySelector<HTMLElement>(".nv-spotlight__next")?.focus();
  }, [open, index]);

  const pad = 6;
  const hole = rect && { top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 };
  // The card goes below the target when there is room, above it otherwise, kept on screen.
  let cardPos: { top: number; left: number } | undefined;
  if (hole && typeof window !== "undefined") {
    const below = hole.top + hole.height + 12;
    const top = below + cardSize.h < window.innerHeight - 8 ? below : Math.max(8, hole.top - 12 - cardSize.h);
    const left = Math.min(Math.max(8, hole.left), window.innerWidth - cardSize.w - 8);
    cardPos = { top, left };
  }
  const last = index === steps.length - 1;

  return (
    <dialog
      ref={dialog}
      className={cx("nv-spotlight", className)}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose("skip");
      }}
    >
      {open && step && (
        <>
          <div className="nv-spotlight__hole" aria-hidden="true" style={hole ?? { top: "50%", left: "50%", width: 0, height: 0 }} />
          <div ref={card} className="nv-spotlight__card" style={cardPos ?? undefined} data-centred={cardPos ? undefined : ""}>
            {step.image && <div className="nv-spotlight__image">{step.image}</div>}
            <h2 id={titleId} className="nv-spotlight__title">
              {step.title}
            </h2>
            <div className="nv-spotlight__content">{step.content}</div>
            <div className="nv-spotlight__foot">
              {steps.length > 1 && <ProgressDots count={steps.length} selected={index} size="sm" label={tr("Step")} />}
              <div className="nv-spotlight__buttons">
                {!last && (
                  <Button size="sm" variant="ghost" onClick={() => onClose("skip")}>
                    {tr("Skip")}
                  </Button>
                )}
                {index > 0 && (
                  <Button size="sm" onClick={() => setIndex(index - 1)}>
                    {tr("Back")}
                  </Button>
                )}
                <Button size="sm" variant="primary" className="nv-spotlight__next" onClick={() => (last ? onClose("done") : setIndex(index + 1))}>
                  {last ? tr("Done") : tr("Next")}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
