import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Button, ButtonGroup, CommandMenu, Divider, FeaturedIcon, FileUploader, FilterBar, SectionHeader, formatBytes, type UploadItem } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("CommandMenu", () => {
  it("opens with Ctrl+K, filters, moves with arrows and runs the item", async () => {
    const newOrder = vi.fn();
    const goCustomers = vi.fn();
    function Demo() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button>Somewhere</button>
          <CommandMenu
            open={open}
            onOpenChange={setOpen}
            groups={[
              { title: "Actions", items: [{ id: "new", label: "New order", icon: "plus", shortcut: ["N"], onSelect: newOrder }] },
              { title: "Pages", items: [{ id: "cust", label: "Customers", keywords: "buyers people", onSelect: goCustomers }, { id: "rep", label: "Reports", onSelect: () => {} }] },
            ]}
          />
        </>
      );
    }
    const { container } = render(<Demo />);
    screen.getByRole("button", { name: "Somewhere" }).focus();
    await userEvent.keyboard("{Control>}k{/Control}");
    const dialog = screen.getByRole("dialog", { name: "Command menu" });
    const box = within(dialog).getByRole("combobox");
    expect(box).toHaveFocus();
    expect(within(dialog).getAllByRole("option")).toHaveLength(3);
    await userEvent.type(box, "buyers");
    const opts = within(dialog).getAllByRole("option");
    expect(opts).toHaveLength(1);
    expect(opts[0]).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Enter}");
    expect(goCustomers).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Somewhere" })).toHaveFocus();

    await userEvent.keyboard("{Control>}k{/Control}");
    await userEvent.type(screen.getByRole("combobox"), "zzz");
    expect(screen.getByText("Nothing matches “zzz”")).toBeInTheDocument();
    await userEvent.clear(screen.getByRole("combobox"));
    await userEvent.keyboard("{ArrowDown}{ArrowUp}{Enter}");
    expect(newOrder).toHaveBeenCalled();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("FileUploader", () => {
  it("refuses wrong types and big files with a reason, and lists files with their state", async () => {
    const add = vi.fn();
    const remove = vi.fn();
    const retry = vi.fn();
    const files: UploadItem[] = [
      { id: "1", name: "quilt.jpg", size: 2_400_000, status: "uploading", progress: 0.4 },
      { id: "2", name: "invoice.pdf", size: 120_000, status: "done" },
      { id: "3", name: "catalogue.pdf", size: 9_000_000, status: "error", error: "The connection dropped." },
    ];
    const { container } = render(<FileUploader files={files} onAdd={add} onRemove={remove} onRetry={retry} accept="image/*,.pdf" maxSize={5 * 1024 * 1024} hint="PNG, JPG or PDF, up to 5 MB" label="Product files" />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const ok = new File(["x"], "a.png", { type: "image/png" });
    const wrong = new File(["x"], "a.exe", { type: "application/x-msdownload" });
    const big = new File([new Uint8Array(6 * 1024 * 1024)], "huge.pdf", { type: "application/pdf" });
    fireEvent.change(input, { target: { files: [ok, wrong, big] } });
    expect(add).toHaveBeenCalledWith([ok]);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("a.exe isn’t a type you can upload here.");
    expect(alert).toHaveTextContent("huge.pdf is 6.0 MB; the limit is 5.0 MB.");
    expect(screen.getByRole("progressbar", { name: "Uploading quilt.jpg" })).toHaveAttribute("aria-valuenow", "40");
    expect(screen.getByText("Uploaded")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledWith("3");
    await userEvent.click(screen.getByRole("button", { name: "Cancel quilt.jpg" }));
    expect(remove).toHaveBeenCalledWith("1");
    expect(formatBytes(512)).toBe("512 B");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Structure", () => {
  it("button group, divider, section header and featured icon", async () => {
    const { container } = render(
      <>
        <SectionHeader title="Team" description="People who can sign in" actions={<Button>Invite</Button>}>
          <ButtonGroup label="View">
            <Button aria-pressed="true">List</Button>
            <Button aria-pressed="false">Grid</Button>
          </ButtonGroup>
        </SectionHeader>
        <Divider>or</Divider>
        <Divider />
        <FeaturedIcon icon="check" tone="success" appearance="halo" label="Done" />
        <FeaturedIcon icon="mail" />
      </>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Team" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "View" })).toBeInTheDocument();
    expect(screen.getAllByRole("separator")).toHaveLength(2);
    expect(screen.getByRole("img", { name: "Done" })).toBeInTheDocument();
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("filter bar searches, removes filters and clears them all", async () => {
    const onChange = vi.fn();
    const remove = vi.fn();
    const clear = vi.fn();
    const { container } = render(
      <FilterBar
        search={{ value: "", onChange, placeholder: "Search orders" }}
        applied={[{ id: "paid", label: "Paid" }, { id: "pune", label: "Pune" }]}
        onRemove={remove}
        onClearAll={clear}
        resultLabel="214 orders"
      />,
    );
    await userEvent.type(screen.getByRole("searchbox", { name: "Search orders" }), "m");
    expect(onChange).toHaveBeenCalledWith("m");
    await userEvent.click(screen.getByRole("button", { name: "Remove filter Pune" }));
    expect(remove).toHaveBeenCalledWith("pune");
    await userEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(clear).toHaveBeenCalled();
    expect(screen.getByText("214 orders")).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});
