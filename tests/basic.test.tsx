import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuTrigger,
  Input,
  Label,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTrigger,
  Textarea,
  Toaster,
  Tooltip,
  toast,
} from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("Button", () => {
  it("clicks, keeps className and passes axe", async () => {
    const onClick = vi.fn();
    const { container } = render(<Button variant="primary" icon="plus" className="extra" onClick={onClick}>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveClass("nv-button", "extra");
    expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(await axeViolations(container)).toEqual([]);
  });
  it("keeps the focus but ignores presses while loading", async () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    const form = (loading: boolean) => (
      <form onSubmit={onSubmit}>
        <input aria-label="Name" />
        <Button type="submit" loading={loading} onClick={onClick}>
          Saving
        </Button>
        <Button href="#next" loading={loading} onClick={onClick}>
          Next
        </Button>
      </form>
    );
    const { rerender } = render(form(false));
    const button = screen.getByRole("button", { name: "Saving" });
    button.focus();
    rerender(form(true));
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter} ");
    await userEvent.type(screen.getByRole("textbox"), "x{Enter}");
    await userEvent.click(screen.getByRole("link", { name: "Next" }));
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(location.hash).toBe("");
    expect(screen.getByRole("button", { name: "Saving" })).toHaveAttribute("aria-busy", "true");
  });
  it("renders a link when given href", () => {
    render(<Button href="/docs">Docs</Button>);
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("href", "/docs");
  });
});

describe("Fields", () => {
  it("labels input, textarea and select", async () => {
    const { container } = render(
      <form>
        <Label htmlFor="name">Name</Label>
        <Input id="name" icon="user" aria-invalid />
        <Label htmlFor="note">Note</Label>
        <Textarea id="note" />
        <Label htmlFor="plan">Plan</Label>
        <Select id="plan" defaultValue="b">
          <option value="a">Free</option>
          <option value="b">Team</option>
        </Select>
      </form>,
    );
    await userEvent.type(screen.getByLabelText("Name"), "Neev");
    expect(screen.getByLabelText("Name")).toHaveValue("Neev");
    await userEvent.selectOptions(screen.getByLabelText("Plan"), "a");
    expect(screen.getByLabelText("Plan")).toHaveValue("a");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Choices", () => {
  it("checkbox, radio group and switch work and are named", async () => {
    const onValue = vi.fn();
    const { container } = render(
      <div>
        <Checkbox label="Email me" />
        <Checkbox label="All" indeterminate />
        <RadioGroup label="Delivery" defaultValue="std" onValueChange={onValue}>
          <Radio value="std" label="Standard" />
          <Radio value="fast" label="Express" description="1–2 days" />
        </RadioGroup>
        <Switch label="Alerts" name="alerts" />
      </div>,
    );
    const box = screen.getByRole("checkbox", { name: "Email me" });
    await userEvent.click(box);
    expect(box).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "All" })).toHaveAttribute("aria-checked", "mixed");

    expect(screen.getByRole("group", { name: "Delivery" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "Express" }));
    expect(onValue).toHaveBeenCalledWith("fast");
    expect(screen.getByRole("radio", { name: "Express" })).toHaveAccessibleDescription("1–2 days");

    const sw = screen.getByRole("switch", { name: "Alerts" });
    await userEvent.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "true");
    expect(container.querySelector('input[name="alerts"]')).toHaveValue("on");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Badge and Card", () => {
  it("render a heading at the chosen level", async () => {
    const { container } = render(
      <Card>
        <CardHeader title="Revenue" description="This month" level={2} action={<Badge tone="success">Up 12%</Badge>} />
        <CardBody>₹4,82,300</CardBody>
      </Card>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Revenue" })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Dialog", () => {
  it("opens, is named and described, closes and returns focus", async () => {
    render(
      <Dialog>
        <DialogTrigger>Invite</DialogTrigger>
        <DialogContent title="Invite a teammate" description="They will get an email.">
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "Invite" });
    await userEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Invite a teammate" });
    expect(dialog).toHaveAccessibleDescription("They will get an email.");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(dialog).not.toHaveAttribute("open"));
    expect(trigger).toHaveFocus();
  });
});

describe("DropdownMenu", () => {
  function Menu({ onRename }: { onRename: () => void }) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={onRename}>Rename</DropdownMenuItem>
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
          <DropdownMenuCheckboxItem checked onCheckedChange={() => {}}>Pinned</DropdownMenuCheckboxItem>
          <DropdownMenuItem tone="danger">Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  it("a row of choices moves sideways, picks one and stays open", async () => {
    const pick = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>You</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup label="Theme" layout="row" value="light" onValueChange={pick} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "You" }));
    expect(screen.getByRole("menuitemradio", { name: "Light" })).toBeChecked();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(pick).toHaveBeenCalledExactlyOnceWith("dark");
    expect(screen.getByRole("menu")).toBeVisible();
  });

  it("opens with the keyboard, moves with arrows and typing, and selects", async () => {
    const onRename = vi.fn();
    render(<Menu onRename={onRename} />);
    const trigger = screen.getByRole("button", { name: "Actions" });
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    const menu = screen.getByRole("menu", { name: "Actions" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveFocus();
    await userEvent.keyboard("r");
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onRename).toHaveBeenCalledOnce();
    expect(menu).not.toBeVisible();
    expect(trigger).toHaveFocus();
  });

  it("closes on Escape and returns focus", async () => {
    render(<Menu onRename={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    expect(screen.getByRole("menuitemcheckbox", { name: "Pinned" })).toHaveAttribute("aria-checked", "true");
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Actions" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Actions" })).toHaveAttribute("aria-expanded", "false");
  });
});

describe("Tabs", () => {
  it("moves with arrow keys and shows one panel", async () => {
    const { container } = render(
      <Tabs defaultValue="day">
        <TabsList aria-label="Period">
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
          <TabsTrigger value="month">Month</TabsTrigger>
        </TabsList>
        <TabsPanel value="day">32 orders</TabsPanel>
        <TabsPanel value="week">218 orders</TabsPanel>
        <TabsPanel value="month">1,204 orders</TabsPanel>
      </Tabs>,
    );
    screen.getByRole("tab", { name: "Day" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Week" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Week" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "Week" })).toHaveTextContent("218 orders");
    await userEvent.keyboard("{Home}{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Month" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByRole("tab").filter((t) => t.tabIndex === 0)).toHaveLength(1);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Tooltip", () => {
  it("shows on focus, describes its trigger and hides on Escape", async () => {
    render(
      <Tooltip content="Print packing slip">
        <Button size="icon" icon="printer" aria-label="Print" />
      </Tooltip>,
    );
    const button = screen.getByRole("button", { name: "Print" });
    expect(button).toHaveAccessibleDescription("Print packing slip");
    await userEvent.tab();
    expect(await screen.findByRole("tooltip")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByRole("tooltip", { hidden: true })).not.toBeVisible());
  });
});

describe("Toast", () => {
  it("announces, runs its action and can be dismissed", async () => {
    const undo = vi.fn();
    render(<Toaster />);
    act(() => {
      toast.success("Order shipped", { description: "Tracking sent.", action: { label: "Undo", onClick: undo } });
    });
    const region = screen.getByRole("region", { name: "Notifications" });
    expect(region.querySelector("[aria-live=polite]")).toHaveTextContent("Order shipped");
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(undo).toHaveBeenCalledOnce();
    expect(screen.queryByText("Order shipped")).not.toBeInTheDocument();
    act(() => {
      toast("Draft saved");
    });
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("Draft saved")).not.toBeInTheDocument();
  });
});

describe("Stylesheet", () => {
  it("keeps link-buttons safe from an app's global link rule", async () => {
    const { readFileSync } = await import("node:fs");
    const css = readFileSync(`${process.cwd()}/dist/styles.css`, "utf8");
    const after = css.slice(css.lastIndexOf("}\n\n/* Outside the layer"));
    expect(after).toContain("a.nv-button");
    expect(after).toContain("color: var(--nv-link-ink)");
  });
});
