import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Breadcrumbs, Code, CodeBlock, DataTable, MenuGroup, MenuItem, MenuSection, Page, PageHeader, Pagination, Panel, SortableList, TableTree, pageItems } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("Breadcrumbs", () => {
  it("marks the current page and folds long trails", async () => {
    const items = ["Shop", "Products", "Textiles", "Quilts", "Indigo", "Dabu quilt"].map((label, i) => ({ label, href: i < 5 ? `/${i}` : undefined }));
    const { container } = render(<Breadcrumbs items={items} maxItems={4} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumbs" });
    expect(within(nav).getByText("Dabu quilt")).toHaveAttribute("aria-current", "page");
    expect(within(nav).queryByRole("link", { name: "Products" })).toBeNull();
    await userEvent.click(within(nav).getByRole("button", { name: "Show 3 more levels" }));
    expect(within(nav).getByRole("link", { name: "Products" })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Pagination", () => {
  it("shows the pages around the current one", () => {
    expect(pageItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageItems(2, 20)).toEqual([1, 2, 3, 4, 5, "gap", 20]);
    expect(pageItems(10, 20)).toEqual([1, "gap", 9, 10, 11, "gap", 20]);
    expect(pageItems(19, 20)).toEqual([1, "gap", 16, 17, 18, 19, 20]);
  });
  it("moves between pages and disables the ends", async () => {
    function Demo() {
      const [p, setP] = useState(1);
      return <Pagination page={p} total={12} onChange={setP} />;
    }
    const { container } = render(<Demo />);
    expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(screen.getByRole("button", { name: "Page 12" }));
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    expect(await axeViolations(container)).toEqual([]);
  });
  it("can render real links", () => {
    render(<Pagination page={3} total={5} getHref={(p) => `?page=${p}`} />);
    expect(screen.getByRole("link", { name: "Page 4" })).toHaveAttribute("href", "?page=4");
  });
});

describe("Menu", () => {
  it("is a list of named sections with links and buttons", async () => {
    const onClick = vi.fn();
    const { container } = render(
      <MenuGroup>
        <MenuSection title="Shop">
          <MenuItem href="/orders" icon="bag" selected after="13">Orders</MenuItem>
          <MenuItem icon="box" description="Stock and prices" onClick={onClick}>Products</MenuItem>
        </MenuSection>
        <MenuSection title="Account" separator>
          <MenuItem disabled>Billing</MenuItem>
        </MenuSection>
      </MenuGroup>,
    );
    expect(screen.getByRole("region", { name: "Shop" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Orders/ })).toHaveAttribute("aria-current", "page");
    await userEvent.click(screen.getByRole("button", { name: /Products/ }));
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Billing" })).toBeDisabled();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Page, PageHeader and Panel", () => {
  it("lays out a header with actions and a resizable panel", async () => {
    const close = vi.fn();
    const { container } = render(
      <Page aside={<Panel title="Order #1042" onClose={close} resizable defaultWidth={360}>Details</Panel>}>
        <PageHeader title="Orders" description="All channels" actions={<button>New order</button>} breadcrumbs={<Breadcrumbs items={[{ label: "Shop", href: "/" }, { label: "Orders" }]} />} />
      </Page>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Orders" })).toBeInTheDocument();
    const panel = screen.getByRole("complementary", { name: "Order #1042" });
    const handle = within(panel).getByRole("separator", { name: "Resize panel" });
    handle.focus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(handle).toHaveAttribute("aria-valuenow", "392");
    await userEvent.keyboard("{End}");
    expect(handle).toHaveAttribute("aria-valuenow", "280");
    await userEvent.click(within(panel).getByRole("button", { name: "Close panel" }));
    expect(close).toHaveBeenCalled();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Code", () => {
  it("shows line numbers and highlighted lines", () => {
    const { container } = render(
      <>
        <p>
          Run <Code>pnpm build</Code>.
        </p>
        <CodeBlock code={"a\nb\nc\nd"} language="ts" showLineNumbers highlight="2-3" />
      </>,
    );
    expect(screen.getByText("pnpm build").tagName).toBe("CODE");
    const lines = container.querySelectorAll(".nv-code__line");
    expect(lines).toHaveLength(4);
    expect([...lines].map((l) => l.hasAttribute("data-marked"))).toEqual([false, true, true, false]);
    expect(screen.getByLabelText("ts code")).toBeInTheDocument();
  });
});

type Cat = { id: string; name: string; stock: number; children?: Cat[] };
const TREE: Cat[] = [
  { id: "q", name: "Quilts", stock: 46, children: [{ id: "q1", name: "Dabu quilt", stock: 6 }, { id: "q2", name: "Kantha quilt", stock: 40 }] },
  { id: "t", name: "Table linen", stock: 120, children: [{ id: "t1", name: "Napkins", stock: 80, children: [{ id: "t1a", name: "Set of 6", stock: 80 }] }] },
];

describe("TableTree", () => {
  it("is a treegrid that opens and closes with the keyboard", async () => {
    const { container } = render(
      <TableTree
        label="Categories"
        items={TREE}
        getKey={(c) => c.id}
        getChildren={(c) => c.children}
        columns={[
          { key: "name", header: "Name", cell: (c) => c.name },
          { key: "stock", header: "Stock", cell: (c) => c.stock, align: "end", width: "6rem" },
        ]}
      />,
    );
    const grid = screen.getByRole("treegrid", { name: "Categories" });
    const rows = () => within(grid).getAllByRole("row").slice(1);
    expect(rows()).toHaveLength(2);
    rows()[0].focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(rows()).toHaveLength(4);
    expect(rows()[0]).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowRight}");
    expect(rows()[1]).toHaveFocus();
    expect(rows()[1]).toHaveAttribute("aria-level", "2");
    await userEvent.keyboard("{ArrowLeft}");
    expect(rows()[0]).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(rows()).toHaveLength(2);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("SortableList", () => {
  it("reorders with the keyboard and announces each move", async () => {
    function Demo() {
      const [stops, setStops] = useState(["Jaipur", "Ajmer", "Pune", "Mumbai"]);
      return <SortableList label="Delivery stops" items={stops} getKey={(s) => s} getLabel={(s) => s} renderItem={(s) => s} onReorder={setStops} />;
    }
    const { container } = render(<Demo />);
    const handle = screen.getByRole("button", { name: "Reorder Pune" });
    handle.focus();
    await userEvent.keyboard(" ");
    expect(screen.getByText(/Picked up Pune, position 3 of 4/)).toBeInTheDocument();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    expect(screen.getByText(/Moved Pune to position 1 of 4/)).toBeInTheDocument();
    await userEvent.keyboard(" ");
    const items = within(screen.getByRole("list", { name: "Delivery stops" })).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual(["Pune", "Jaipur", "Ajmer", "Mumbai"]);

    screen.getByRole("button", { name: "Reorder Mumbai" }).focus();
    await userEvent.keyboard(" {ArrowUp}{Escape}");
    expect(screen.getByText(/Cancelled. Mumbai is back at position 4/)).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("DataTable selection", () => {
  it("selects rows, selects all matching rows, and shows bulk actions", async () => {
    const rows = [
      { id: "1042", name: "Meera" },
      { id: "1041", name: "Kabir" },
      { id: "1040", name: "Ananya" },
    ];
    const onSel = vi.fn();
    const { container } = render(
      <DataTable
        label="Orders"
        data={rows}
        rowKey={(r) => r.id}
        rowLabel={(r) => `order #${r.id}`}
        columns={[{ key: "name", header: "Customer" }]}
        selectable
        onSelectionChange={onSel}
        bulkActions={(keys) => <button>Ship {keys.length}</button>}
      />,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Select order #1041" }));
    expect(onSel).toHaveBeenLastCalledWith(["1041"]);
    expect(screen.getByRole("group", { name: "Selected rows" })).toHaveTextContent("1 selected");
    expect(screen.getByRole("button", { name: "Ship 1" })).toBeInTheDocument();
    const all = screen.getByRole("checkbox", { name: "Select all 3 orders" });
    expect((all as HTMLInputElement).indeterminate).toBe(true);
    await userEvent.click(all);
    expect(onSel).toHaveBeenLastCalledWith(["1041", "1042", "1040"]);
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onSel).toHaveBeenLastCalledWith([]);
    expect(await axeViolations(container)).toEqual([]);
  });
});
