import { describe, expect, it, vi } from "vitest";
import { render, screen, within, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Banner, Button, Dialog, DialogContent, DialogTrigger, Drawer, InlineDialog, InlineMessage, Popup, SectionMessage, Spotlight, Toaster, toast } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("Messages", () => {
  it("banner: problems are alerts and can't be dismissed; announcements can", async () => {
    const dismiss = vi.fn();
    render(
      <>
        <Banner tone="danger" action={{ label: "Update payment", href: "/billing" }}>Your card was declined.</Banner>
        <Banner tone="announcement" onDismiss={dismiss}>Maintenance tonight, 1–2 am.</Banner>
      </>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Your card was declined. Update payment");
    expect(screen.getAllByRole("button", { name: "Dismiss" })).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(dismiss).toHaveBeenCalled();
  });

  it("section message is a region named by its title, with actions", async () => {
    const act1 = vi.fn();
    const { container } = render(
      <SectionMessage tone="warning" title="3 products are out of stock" actions={[{ label: "Restock now", onClick: act1 }, { label: "Learn more", href: "#" }]}>
        They are hidden from the shop until you restock.
      </SectionMessage>,
    );
    const region = screen.getByRole("region", { name: "3 products are out of stock" });
    await userEvent.click(within(region).getByRole("button", { name: "Restock now" }));
    expect(act1).toHaveBeenCalled();
    expect(await axeViolations(container)).toEqual([]);
  });

  it("inline message opens its details and Escape returns focus", async () => {
    render(<InlineMessage tone="danger" title="2 problems">The address is missing a PIN code.</InlineMessage>);
    const btn = screen.getByRole("button", { name: "2 problems" });
    expect(btn).toHaveAttribute("aria-haspopup", "dialog");
    await userEvent.click(btn);
    expect(screen.getByRole("dialog", { name: "2 problems" })).toHaveTextContent("PIN code");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByText(/PIN code/)).toBeNull();
    expect(btn).toHaveFocus();
  });
});

describe("Popup and InlineDialog", () => {
  it("popup moves focus inside, closes from inside, and returns focus", async () => {
    render(
      <Popup label="Filters" trigger={(p) => <Button {...p}>Filters</Button>}>
        {(close) => (
          <>
            <label>
              <input type="checkbox" /> Paid only
            </label>
            <Button onClick={close}>Apply</Button>
          </>
        )}
      </Popup>,
    );
    const trigger = screen.getByRole("button", { name: "Filters" });
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(within(dialog).getByRole("checkbox")).toHaveFocus();
    await userEvent.click(within(dialog).getByRole("button", { name: "Apply" }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  it("inline dialog wraps its control and keeps its own click", async () => {
    const own = vi.fn();
    render(
      <InlineDialog label="About margins" content="Margin is price minus cost.">
        <Button onClick={own}>What is margin?</Button>
      </InlineDialog>,
    );
    const btn = screen.getByRole("button", { name: "What is margin?" });
    await userEvent.click(btn);
    expect(own).toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "About margins" })).toHaveTextContent("price minus cost");
    expect(btn).toHaveAttribute("aria-expanded", "true");
  });
});

describe("Drawer", () => {
  it("opens as a modal dialog with a title and returns focus when closed", async () => {
    function Demo() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open order</Button>
          <Drawer open={open} onOpenChange={setOpen} title="Order #1042" description="Meera Joshi, Pune" footer={<Button onClick={() => setOpen(false)}>Done</Button>}>
            <p>2 items</p>
          </Drawer>
        </>
      );
    }
    render(<Demo />);
    const opener = screen.getByRole("button", { name: "Open order" });
    await userEvent.click(opener);
    const drawer = screen.getByRole("dialog", { name: "Order #1042" });
    expect(drawer).toHaveAttribute("open");
    expect(drawer).toHaveAccessibleDescription("Meera Joshi, Pune");
    await userEvent.click(within(drawer).getByRole("button", { name: "Close" }));
    expect(drawer).not.toHaveAttribute("open");
    expect(opener).toHaveFocus();
  });
});

describe("Dialog sizes and appearance", () => {
  it("a danger dialog marks its title", async () => {
    render(
      <Dialog>
        <DialogTrigger>Delete</DialogTrigger>
        <DialogContent title="Delete 3 orders?" appearance="danger" size="sm">
          <p>You can’t undo this.</p>
        </DialogContent>
      </Dialog>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    const d = screen.getByRole("dialog", { name: "Delete 3 orders?" });
    expect(d).toHaveAttribute("data-appearance", "danger");
    expect(d.querySelector(".nv-dialog__title-icon")).not.toBeNull();
  });
});

describe("Toast as a flag", () => {
  it("shows two actions and the bold look", async () => {
    const view = vi.fn();
    render(<Toaster />);
    act(() => {
      toast.warning("Batch 48 is late", {
        description: "6 orders will ship a day later.",
        appearance: "bold",
        duration: Infinity,
        actions: [{ label: "View orders", onClick: view }, { label: "Tell customers", onClick: () => {} }],
      });
    });
    const item = screen.getByText("Batch 48 is late").closest("li")!;
    expect(item).toHaveAttribute("data-appearance", "bold");
    expect(within(item).getAllByRole("button")).toHaveLength(3);
    await userEvent.click(within(item).getByRole("button", { name: "View orders" }));
    expect(view).toHaveBeenCalled();
    expect(screen.queryByText("Batch 48 is late")).toBeNull();
  });
});

describe("Spotlight", () => {
  it("walks through steps and can be skipped", async () => {
    const onClose = vi.fn();
    function Demo() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button id="new-order">New order</button>
          <button id="export">Export</button>
          <Spotlight
            open={open}
            onClose={(r) => {
              onClose(r);
              setOpen(false);
            }}
            steps={[
              { target: "#new-order", title: "Create orders here", content: "Phone and shop orders too." },
              { target: "#export", title: "Export for your accountant", content: "CSV or Excel." },
            ]}
          />
        </>
      );
    }
    render(<Demo />);
    const tour = screen.getByRole("dialog", { name: "Create orders here" });
    expect(within(tour).getByRole("button", { name: "Next" })).toHaveFocus();
    expect(within(tour).getByRole("img", { name: "Step 1 of 2" })).toBeInTheDocument();
    await userEvent.click(within(tour).getByRole("button", { name: "Next" }));
    expect(screen.getByRole("dialog", { name: "Export for your accountant" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    await userEvent.click(screen.getByRole("button", { name: "Skip" }));
    expect(onClose).toHaveBeenCalledWith("skip");
  });
});
