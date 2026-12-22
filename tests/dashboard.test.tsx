import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  BarChart,
  DataTable,
  EmptyState,
  Field,
  FormActions,
  FormLayout,
  FormSection,
  Input,
  LineChart,
  Sidebar,
  SidebarInset,
  SidebarItem,
  SidebarLayout,
  SidebarNav,
  SidebarTrigger,
  Skeleton,
  StatCard,
  ThemeProvider,
  ThemeToggle,
  TopBar,
  TopBarTitle,
  type Column,
} from "../src/index.ts";
import { axeViolations } from "./a11y";

type Row = { id: string; name: string; city: string; amount: number };
const DATA: Row[] = Array.from({ length: 25 }, (_, i) => ({
  id: `r${i}`,
  name: `Person ${String(i + 1).padStart(2, "0")}`,
  city: i % 2 ? "Pune" : "Kochi",
  amount: (i * 37) % 100,
}));
const COLUMNS: Column<Row>[] = [
  { key: "name", header: "Name", sortable: true, searchValue: (r) => `${r.name} ${r.city}` },
  { key: "amount", header: "Amount", sortable: true, align: "end" },
];

describe("DataTable", () => {
  it("pages, sorts, searches computed values and recovers from no matches", async () => {
    const { container } = render(<DataTable label="People" columns={COLUMNS} data={DATA} rowKey={(r) => r.id} />);
    const region = screen.getByRole("region", { name: "People" });
    expect(within(region).getAllByRole("row")).toHaveLength(11);
    expect(screen.getByText("1–10 of 25")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("11–20 of 25")).toBeInTheDocument();

    const sort = screen.getByRole("button", { name: "Amount" });
    await userEvent.click(sort);
    expect(sort.closest("th")).toHaveAttribute("aria-sort", "ascending");
    expect(within(region).getAllByRole("row")[1]).toHaveTextContent("0");
    await userEvent.click(sort);
    expect(sort.closest("th")).toHaveAttribute("aria-sort", "descending");
    expect(within(region).getAllByRole("row")[1]).toHaveTextContent("99");

    const search = screen.getByRole("searchbox", { name: "Search people" });
    await userEvent.type(search, "pune");
    expect(screen.getByText("1–10 of 12")).toBeInTheDocument();
    await userEvent.clear(search);
    await userEvent.type(search, "zzz");
    expect(screen.getByRole("heading", { name: "No matches" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByText("1–10 of 25")).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Rows per page" }), "20");
    expect(screen.getByText("1–20 of 25")).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("StatCard", () => {
  it("says the direction in words and colours it by whether it is good", () => {
    render(<StatCard label="Refund rate" value="1.8%" change={0.6} goodWhen="down" />);
    expect(screen.getByText("Up")).toHaveClass("nv-sr-only");
    expect(screen.getByText("Up").closest(".nv-stat__delta")).toHaveAttribute("data-tone", "bad");
  });
  it("is busy while loading", () => {
    const { container } = render(<StatCard label="Orders" value="1,204" loading />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("1,204")).not.toBeInTheDocument();
  });
});

describe("Charts", () => {
  const data = [
    { month: "Jan", revenue: 300, target: 250 },
    { month: "Feb", revenue: 420, target: 300 },
    { month: "Mar", revenue: 380, target: 350 },
  ];
  it("labels the figure, reads points by keyboard and carries a data table", async () => {
    const { container } = render(
      <LineChart
        data={data}
        x="month"
        series={[{ key: "revenue", label: "Revenue" }, { key: "target", label: "Target", dashed: true }]}
        title="Revenue by month"
        description="Revenue beat the target every month."
        area
      />,
    );
    const fig = screen.getByRole("figure", { name: "Revenue by month" });
    expect(fig).toHaveAccessibleDescription("Revenue beat the target every month.");
    expect(within(fig).getByRole("table", { name: "Revenue by month" })).toBeInTheDocument();
    expect(within(fig).getAllByRole("row")).toHaveLength(4);
    screen.getByRole("group", { name: /Use the arrow keys/ }).focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByText("Feb: Revenue 420, Target 300")).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
  it("bar chart works in both layouts", () => {
    render(
      <>
        <BarChart data={data} x="month" series={[{ key: "revenue", label: "Revenue" }]} title="Vertical" />
        <BarChart data={data} x="month" series={[{ key: "revenue", label: "Revenue" }]} title="Horizontal" layout="horizontal" />
      </>,
    );
    expect(screen.getByRole("figure", { name: "Vertical" })).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "Horizontal" })).toBeInTheDocument();
  });
});

describe("Form layout", () => {
  it("wires label, help and error to the control and names the section", async () => {
    const { container } = render(
      <FormLayout aria-label="Shop settings">
        <FormSection title="Contact" description="How customers reach you.">
          <Field label="Email" description="Shown on invoices." error="Enter the whole email address.">
            <Input type="email" />
          </Field>
        </FormSection>
        <FormActions>
          <button type="submit">Save</button>
        </FormActions>
      </FormLayout>,
    );
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Shown on invoices. Enter the whole email address.");
    expect(screen.getByRole("group", { name: "Contact" })).toHaveAccessibleDescription("How customers reach you.");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Empty state and skeleton", () => {
  it("has a heading, and skeletons are hidden from screen readers", () => {
    render(
      <div>
        <EmptyState icon="inbox" title="No invoices yet" description="Create one to get paid." />
        <Skeleton data-testid="sk" />
      </div>,
    );
    expect(screen.getByRole("heading", { name: "No invoices yet" })).toBeInTheDocument();
    expect(screen.getByTestId("sk")).toHaveAttribute("aria-hidden", "true");
  });
});

const SHELL = (
  <SidebarLayout>
    <Sidebar label="App">
      <SidebarNav>
        <SidebarItem href="#a" icon="grid" active>Home</SidebarItem>
        <SidebarItem href="#b" icon="chart" end={4}>Reports</SidebarItem>
      </SidebarNav>
    </Sidebar>
    <SidebarInset>
      <TopBar>
        <SidebarTrigger />
        <TopBarTitle description="All shops">Home</TopBarTitle>
      </TopBar>
    </SidebarInset>
  </SidebarLayout>
);

describe("Sidebar layout", () => {
  it("collapses to a rail on wide screens", async () => {
    render(SHELL);
    expect(screen.getByRole("heading", { level: 1, name: "Home" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    const trigger = screen.getByRole("button", { name: "Collapse sidebar" });
    await userEvent.click(trigger);
    expect(trigger).toHaveAccessibleName("Expand sidebar");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("opens a drawer on phones that closes when a link is chosen", async () => {
    const real = window.matchMedia;
    window.matchMedia = ((q: string) => ({ ...real(q), matches: false, addEventListener() {}, removeEventListener() {} })) as typeof window.matchMedia;
    render(SHELL);
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const drawer = screen.getByRole("dialog", { name: "App menu" });
    expect(drawer).toHaveAttribute("open");
    await userEvent.click(within(drawer).getByRole("link", { name: /^Reports/ }));
    expect(drawer).not.toHaveAttribute("open");
    window.matchMedia = real;
  });
});

describe("Theme", () => {
  it("switches the class on <html> and remembers the choice", async () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Dark" }));
    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem("neev-theme")).toBe("dark");
    expect(screen.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "Device" }));
    expect(document.documentElement).not.toHaveClass("dark");
    expect(localStorage.getItem("neev-theme")).toBeNull();
  });
});

describe("figures and charts", () => {
  it("StatCard says its change in words, without a box", () => {
    const { container } = render(<StatCard plain size="hero" label="Revenue" value="₹4,82,300" note={<><b>₹37,400 more</b> than November</>} change={4} />);
    expect(screen.getByText("₹37,400 more")).toBeInTheDocument();
    expect(container.querySelector(".nv-stat")).toHaveAttribute("data-plain", "true");
    expect(container.querySelector(".nv-stat__delta")).toBeNull();
  });
});
