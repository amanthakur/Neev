import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ActivityFeed, DonutChart, Gauge, NotificationList, ProgressCircle, TreeView } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("ActivityFeed", () => {
  it("lists who did what and when, newest first", async () => {
    const { container } = render(
      <ActivityFeed
        label="Order activity"
        items={[
          { id: "1", actor: { name: "Kabir Rao" }, action: "shipped the order", time: <time dateTime="2026-12-15T10:00">2h ago</time>, unread: true },
          { id: "2", icon: "rupee", action: "Payment of ₹6,400 received", time: "Yesterday", content: <p>UPI, reference 4471</p> },
        ]}
      />,
    );
    const list = screen.getByRole("list", { name: "Order activity" });
    const items = within(list).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Kabir Rao shipped the order2h ago, unread");
    expect(items[1]).toHaveTextContent("UPI, reference 4471");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("NotificationList", () => {
  it("counts unread, opens items and marks all read", async () => {
    const open = vi.fn();
    const all = vi.fn();
    const { container } = render(
      <NotificationList
        onOpen={open}
        onMarkAllRead={all}
        items={[
          { id: "a", title: "Meera commented on order #1042", time: "5 min ago", unread: true, actor: { name: "Meera Joshi" } },
          { id: "b", title: "Stock is low", body: "6 dabu quilts left", time: "1 h ago", icon: "alert", tone: "warning" },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { name: "Notifications 1 unread" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Meera commented.*Unread/ }));
    expect(open).toHaveBeenCalledWith("a");
    await userEvent.click(screen.getByRole("button", { name: "Mark all as read" }));
    expect(all).toHaveBeenCalled();
    expect(await axeViolations(container)).toEqual([]);
  });
  it("says when there is nothing new", () => {
    render(<NotificationList items={[]} />);
    expect(screen.getByText("You’re all caught up.")).toBeInTheDocument();
  });
});

describe("Rings and donut", () => {
  it("progress circle, gauge and donut give their values in words", async () => {
    const { container } = render(
      <>
        <ProgressCircle value={0.72} label="Storage used" />
        <Gauge label="Today’s goals" rings={[{ label: "Orders packed", value: 0.8 }, { label: "Replies sent", value: 0.45, display: "9 of 20" }]} />
        <DonutChart title="Orders by channel" data={[{ label: "Website", value: 27 }, { label: "Marketplace", value: 19 }, { label: "Wholesale", value: 9 }, { label: "Studio", value: 9 }]} summary="The website brings the most orders." />
      </>,
    );
    expect(screen.getByRole("progressbar", { name: "Storage used" })).toHaveAttribute("aria-valuenow", "72");
    const gauge = screen.getByRole("figure", { name: "Today’s goals" });
    expect(gauge).toHaveTextContent("Orders packed80%");
    expect(gauge).toHaveTextContent("Replies sent9 of 20");
    const donut = screen.getByRole("figure", { name: "Orders by channel" });
    expect(donut).toHaveTextContent("Website27 42%");
    expect(donut).toHaveTextContent("64Total");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("TreeView", () => {
  it("moves, opens, closes, selects and jumps by letter", async () => {
    const onSelect = vi.fn();
    const { container } = render(
      <TreeView
        label="Folders"
        onSelect={onSelect}
        items={[
          { id: "orders", label: "Orders", icon: "folder", children: [{ id: "dec", label: "December" }, { id: "nov", label: "November" }] },
          { id: "products", label: "Products", icon: "folder", children: [{ id: "quilts", label: "Quilts" }] },
          { id: "reports", label: "Reports", icon: "chart" },
        ]}
      />,
    );
    const tree = screen.getByRole("tree", { name: "Folders" });
    const first = within(tree).getAllByRole("treeitem")[0];
    first.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(first).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("treeitem", { name: "December" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("dec");
    expect(screen.getByRole("treeitem", { name: "December" })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("r");
    expect(screen.getByRole("treeitem", { name: "Reports" })).toHaveFocus();
    await userEvent.keyboard("{Home}{ArrowLeft}");
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(await axeViolations(container)).toEqual([]);
  });
});
