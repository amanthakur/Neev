"use client";

import { createContext, useContext, useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useControllable } from "../lib/hooks.ts";
import { Icon } from "../lib/icons.tsx";
import { Button, type ButtonProps } from "./button.tsx";

type DialogState = { open: boolean; setOpen: (open: boolean) => void; titleId: string; descriptionId: string };
const DialogCtx = createContext<DialogState | null>(null);
const useDialog = () => {
  const ctx = useContext(DialogCtx);
  if (!ctx) throw new Error("Dialog parts must be inside <Dialog>.");
  return ctx;
};

export type DialogProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; children: ReactNode };

/** A modal window for a short task or a decision. Built on the browser's <dialog>, which keeps focus
 *  inside, closes on Escape and hides the rest of the page from screen readers. */
export function Dialog({ open, defaultOpen = false, onOpenChange, children }: DialogProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const id = useId();
  return (
    <DialogCtx.Provider value={{ open: isOpen, setOpen, titleId: `${id}-title`, descriptionId: `${id}-description` }}>
      {children}
    </DialogCtx.Provider>
  );
}

/** A Button that opens the dialog. Takes every Button prop. */
export function DialogTrigger({ onClick, ...props }: ButtonProps) {
  const { open, setOpen } = useDialog();
  return (
    <Button
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={(e) => {
        onClick?.(e);
        setOpen(true);
      }}
      {...props}
    />
  );
}

export type DialogContentProps = Omit<ComponentProps<"dialog">, "open" | "title"> & {
  title: ReactNode;
  description?: ReactNode;
  /** The close button in the corner. */
  showClose?: boolean;
  /** Width: sm 26rem, md 32rem, lg 42rem, xl 60rem. Full fills the screen, for editors and long forms. */
  size?: "sm" | "md" | "lg" | "xl" | "full";
  /** Warning and danger add an icon and colour to the title, for confirming risky actions. */
  appearance?: "default" | "warning" | "danger";
};

export function DialogContent({ title, description, showClose = true, size = "md", appearance = "default", className, children, ...props }: DialogContentProps) {
  const tr = useLabels();
  const { open, setOpen, titleId, descriptionId } = useDialog();
  const ref = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnTo.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={cx("nv-dialog", className)}
      data-size={size}
      data-appearance={appearance !== "default" ? appearance : undefined}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={() => {
        setOpen(false);
        returnTo.current?.focus();
      }}
      onCancel={(e) => {
        e.preventDefault();
        setOpen(false);
      }}
      onClick={(e) => {
        // A click on the backdrop lands on the <dialog> itself, outside its inner box.
        if (e.target === e.currentTarget) setOpen(false);
      }}
      {...props}
    >
      {open && (
        <div className="nv-dialog__box">
          <div className="nv-dialog__header">
            <h2 id={titleId} className="nv-dialog__title">
              {appearance !== "default" && <Icon name={appearance === "danger" ? "alert-circle" : "alert"} className="nv-dialog__title-icon" />}
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="nv-dialog__description">
                {description}
              </p>
            )}
          </div>
          {children}
          {showClose && (
            <button type="button" className="nv-dialog__close" aria-label={tr("Close")} onClick={() => setOpen(false)}>
              <Icon name="close" />
            </button>
          )}
        </div>
      )}
    </dialog>
  );
}

/** The row of buttons at the bottom. Primary action last, so it sits on the right. */
export function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("nv-dialog__footer", className)} {...props} />;
}

/** A Button that closes the dialog. */
export function DialogClose({ onClick, ...props }: ButtonProps) {
  const { setOpen } = useDialog();
  return (
    <Button
      onClick={(e) => {
        onClick?.(e);
        setOpen(false);
      }}
      {...props}
    />
  );
}
