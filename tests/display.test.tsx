import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Avatar,
  AvatarGroup,
  Comment,
  DateLabel,
  Image,
  Lozenge,
  ObjectIcon,
  ProgressBar,
  ProgressDots,
  ProgressTracker,
  Spinner,
  Tag,
  TagGroup,
  Tile,
  initials,
} from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("Avatar", () => {
  it("shows initials, says presence and status, and falls back when the photo fails", () => {
    expect(initials("Meera Joshi")).toBe("MJ");
    expect(initials("kabir")).toBe("K");
    expect(initials("Ananya Rao Iyer")).toBe("AI");
    const { container } = render(
      <>
        <Avatar name="Meera Joshi" presence="online" />
        <Avatar name="Kabir Rao" src="/missing.jpg" status="approved" />
        <Avatar name="Indigo Loom" appearance="square" href="/team" />
      </>,
    );
    expect(screen.getByRole("img", { name: "Meera Joshi (online)" })).toHaveTextContent("MJ");
    const kabir = screen.getByRole("img", { name: "Kabir Rao (approved)" });
    fireEvent.error(kabir.querySelector("img")!);
    expect(kabir).toHaveTextContent("KR");
    expect(screen.getByRole("link", { name: "Indigo Loom" })).toHaveAttribute("data-shape", "square");
    return axeViolations(container).then((v) => expect(v).toEqual([]));
  });

  it("groups avatars and folds the rest into +N", async () => {
    const people = ["Meera Joshi", "Kabir Rao", "Ananya Iyer", "Dev Sharma", "Isha Patel", "Rohan Mehta"].map((name) => ({ name }));
    const { container } = render(<AvatarGroup people={people} max={4} label="Watchers" />);
    const group = screen.getByRole("list", { name: "Watchers: 6" });
    expect(within(group).getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByRole("img", { name: "3 more: Dev Sharma, Isha Patel, Rohan Mehta" })).toHaveTextContent("+3");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Image, Tile and ObjectIcon", () => {
  it("needs alt text, keeps a placeholder on error, and names tiles only when asked", () => {
    render(
      <>
        <Image src="/quilt.jpg" alt="Indigo dabu quilt on a bed" aspectRatio="4 / 3" />
        <Tile label="Studio">🏠</Tile>
        <ObjectIcon type="invoice" label="Invoice" />
        <ObjectIcon type="order" />
      </>,
    );
    const img = screen.getByRole("img", { name: "Indigo dabu quilt on a bed" });
    expect(img).toHaveAttribute("loading", "lazy");
    fireEvent.error(img);
    expect(screen.getByRole("img", { name: "Indigo dabu quilt on a bed" }).tagName).toBe("SPAN");
    expect(screen.getByRole("img", { name: "Studio" })).toHaveAttribute("data-tone", "neutral");
    expect(screen.getByRole("img", { name: "Invoice" })).toHaveAttribute("data-tone", "info");
    expect(screen.getAllByRole("img")).toHaveLength(3);
  });
});

describe("Labels", () => {
  it("lozenge, tags with remove and link, and a tag group list", async () => {
    const remove = vi.fn();
    const { container } = render(
      <>
        <Lozenge tone="success">Shipped</Lozenge>
        <Lozenge tone="danger" bold>Payment failed</Lozenge>
        <TagGroup label="Categories">
          <Tag href="/tags/quilts">Quilts</Tag>
          <Tag tone="accent" onRemove={remove}>Gift</Tag>
        </TagGroup>
      </>,
    );
    expect(screen.getByText("Shipped").parentElement).toHaveAttribute("data-tone", "success");
    expect(within(screen.getByRole("list", { name: "Categories" })).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Quilts" })).toHaveAttribute("href", "/tags/quilts");
    await userEvent.click(screen.getByRole("button", { name: "Remove Gift" }));
    expect(remove).toHaveBeenCalled();
    expect(await axeViolations(container)).toEqual([]);
  });

  it("date labels mark overdue due dates in colour and words", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 15));
    render(
      <>
        <DateLabel value="2026-12-10" due locale="en-GB" />
        <DateLabel value="2026-12-15" due locale="en-GB" />
        <DateLabel value="2026-12-20" due locale="en-GB" />
      </>,
    );
    const [past, today, later] = document.querySelectorAll("time");
    expect(past).toHaveAttribute("data-tone", "danger");
    expect(past).toHaveTextContent("10 Dec, overdue");
    expect(today).toHaveAttribute("data-tone", "warning");
    expect(today).toHaveAttribute("dateTime", "2026-12-15");
    expect(later).toHaveAttribute("data-tone", "neutral");
    vi.useRealTimers();
  });
});

describe("Loading and status", () => {
  it("spinner and progress bar speak to screen readers", () => {
    render(
      <>
        <Spinner label="Loading orders" />
        <ProgressBar label="Uploading photos" value={0.42} showLabel />
        <ProgressBar label="Importing" />
      </>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Loading orders");
    const bar = screen.getByRole("progressbar", { name: "Uploading photos" });
    expect(bar).toHaveAttribute("aria-valuenow", "42");
    expect(screen.getByText("42%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Importing" })).not.toHaveAttribute("aria-valuenow");
  });

  it("progress dots can be static or pressable", async () => {
    const onSelect = vi.fn();
    const { rerender } = render(<ProgressDots count={4} selected={1} label="Tip" />);
    expect(screen.getByRole("img", { name: "Tip 2 of 4" })).toBeInTheDocument();
    rerender(<ProgressDots count={4} selected={1} label="Tip" onSelect={onSelect} />);
    expect(screen.getByRole("button", { name: "Tip 2 of 4" })).toHaveAttribute("aria-current", "step");
    await userEvent.click(screen.getByRole("button", { name: "Tip 4 of 4" }));
    expect(onSelect).toHaveBeenCalledWith(3);
  });

  it("progress tracker marks done, current and future steps", async () => {
    const back = vi.fn();
    const { container } = render(
      <ProgressTracker
        label="Order progress"
        steps={[
          { id: "a", label: "Ordered", status: "done", onClick: back },
          { id: "b", label: "Dyed", status: "done" },
          { id: "c", label: "Printing", status: "current" },
          { id: "d", label: "Shipped", status: "todo" },
        ]}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Order progress" });
    expect(within(nav).getAllByRole("listitem")[2]).toHaveAttribute("aria-current", "step");
    expect(nav).toHaveTextContent("2 of 4 steps done");
    await userEvent.click(screen.getByRole("button", { name: "Ordered, done" }));
    expect(back).toHaveBeenCalled();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Comment", () => {
  it("shows author, time, actions, errors and replies", async () => {
    const like = vi.fn();
    const retry = vi.fn();
    const { container } = render(
      <Comment
        author={{ name: "Meera Joshi" }}
        role="Customer"
        time={<time dateTime="2026-12-15T10:00">2 hours ago</time>}
        edited
        restrictedTo="Only the studio team"
        actions={[{ label: "Like", onClick: like }, { label: "Reply", onClick: () => {} }]}
        replies={
          <Comment author={{ name: "Kabir Rao" }} error={{ message: "Couldn’t send.", actions: [{ label: "Retry", onClick: retry }] }}>
            We’ll ship it Friday.
          </Comment>
        }
      >
        Can the quilt come gift-wrapped?
      </Comment>,
    );
    const meera = screen.getByRole("article", { name: "Comment by Meera Joshi" });
    expect(meera).toHaveTextContent("Edited");
    expect(meera).toHaveTextContent("Only the studio team");
    await userEvent.click(within(meera).getAllByRole("button", { name: "Like" })[0]);
    expect(like).toHaveBeenCalled();
    const kabir = screen.getByRole("article", { name: "Comment by Kabir Rao" });
    expect(within(kabir).getByRole("alert")).toHaveTextContent("Couldn’t send.");
    await userEvent.click(within(kabir).getByRole("button", { name: "Retry" }));
    expect(retry).toHaveBeenCalled();
    expect(await axeViolations(container)).toEqual([]);
  });
});
