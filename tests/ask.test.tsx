import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { AskComposer, CardBoard, DropArea, RecordingBar, TaskPanel, readLink, type Mention } from "../src/index.ts";

const MENTIONS: Mention[] = [
  { id: "call", label: "Call with Bagru", meta: "Today", group: "Calls" },
  { id: "o1", label: "Order 2291", meta: "Kabir", group: "Orders" },
  { id: "o2", label: "Order 2304", meta: "Ananya", group: "Orders" },
];
const box = () => screen.getByRole("textbox", { name: "Message" });

describe("AskComposer", () => {
  it("adds a mention from the keyboard and sends it with the words", async () => {
    const onSend = vi.fn();
    const user = userEvent.setup();
    render(<AskComposer onSend={onSend} mentions={MENTIONS} />);
    await user.type(box(), "look at @order");
    expect(screen.getAllByRole("option")).toHaveLength(2);
    expect(box()).toHaveAttribute("aria-activedescendant", screen.getAllByRole("option")[0].id);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onSend).not.toHaveBeenCalled();
    expect(box()).toHaveValue("look at ");
    expect(screen.getByRole("button", { name: "Remove Order 2304" })).toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(onSend).toHaveBeenCalledWith("look at", expect.objectContaining({ mentions: [MENTIONS[2]], files: [] }));
    expect(box()).toHaveValue("");
    expect(screen.queryByRole("button", { name: "Remove Order 2304" })).toBeNull();
  });

  it("an email address does not open the list, and Escape leaves @ as text", async () => {
    const user = userEvent.setup();
    render(<AskComposer onSend={() => {}} mentions={MENTIONS} />);
    await user.type(box(), "meera@call");
    expect(screen.queryByRole("listbox")).toBeNull();
    await user.type(box(), " @call{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(box()).toHaveValue("meera@call @call");
  });

  it("offers talking while the box is empty, and Send once there are words", async () => {
    const onTalk = vi.fn();
    const user = userEvent.setup();
    render(<AskComposer onSend={() => {}} onTalk={onTalk} />);
    await user.click(screen.getByRole("button", { name: "Talk instead of writing" }));
    expect(onTalk).toHaveBeenCalledOnce();
    await user.type(box(), "hello");
    expect(screen.queryByRole("button", { name: "Talk instead of writing" })).toBeNull();
    expect(screen.getByRole("button", { name: "Send" })).toBeEnabled();
  });

  it("Backspace at the start removes the last mention", async () => {
    const user = userEvent.setup();
    render(<AskComposer onSend={() => {}} mentions={MENTIONS} defaultMentions={[MENTIONS[0], MENTIONS[1]]} />);
    await user.click(box());
    await user.keyboard("{Backspace}");
    expect(screen.queryByRole("button", { name: "Remove Order 2291" })).toBeNull();
    expect(screen.getByRole("button", { name: "Remove Call with Bagru" })).toBeInTheDocument();
  });

  it("keeps the draft while files are added, and refuses types it can't take", async () => {
    const user = userEvent.setup();
    render(<AskComposer onSend={() => {}} attachments=".pdf" defaultText="read this" />);
    await user.click(screen.getByRole("button", { name: "Add files or links" }));
    expect(screen.queryByRole("textbox", { name: "Message" })).toBeNull();
    const data = { types: ["Files"], files: [new File(["a"], "prices.pdf", { type: "application/pdf" }), new File(["b"], "song.mp3", { type: "audio/mpeg" })], getData: () => "" };
    fireEvent.drop(screen.getByRole("form", { name: "Send a message" }), { dataTransfer: data });
    expect(box()).toHaveValue("read this");
    expect(screen.getByText("prices.pdf")).toBeInTheDocument();
    expect(screen.queryByText("song.mp3")).toBeNull();
    expect(screen.getByText("1 not added. This takes .pdf.")).toBeInTheDocument();
  });

  it("ideas give way to typing, wait while busy, and stay closed until there are new ones", async () => {
    const onSend = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<AskComposer onSend={onSend} busy ideas={[{ prompt: "Make it shorter" }]} />);
    await user.click(screen.getByRole("button", { name: "Make it shorter" }));
    expect(onSend).not.toHaveBeenCalled();
    expect(box()).toHaveValue("Make it shorter");
    await user.clear(box());
    await user.click(screen.getByRole("button", { name: "Hide ideas" }));
    expect(screen.queryByRole("button", { name: "Make it shorter" })).toBeNull();
    rerender(<AskComposer onSend={onSend} ideas={[{ prompt: "Put it in Hindi" }]} />);
    await user.click(screen.getByRole("button", { name: "Put it in Hindi" }));
    expect(onSend).toHaveBeenCalledWith("Put it in Hindi", expect.anything());
  });

  it("sends the tools and model that are on", async () => {
    const onSend = vi.fn();
    const user = userEvent.setup();
    render(<AskComposer onSend={onSend} models={[{ id: "fast", label: "Fast" }]} tools={[{ id: "web", label: "Web", icon: "globe" }]} />);
    await user.click(screen.getByRole("button", { name: "Web", pressed: false }));
    await user.type(box(), "hi{Enter}");
    expect(onSend).toHaveBeenCalledWith("hi", expect.objectContaining({ tools: ["web"], model: "fast" }));
  });
});

describe("its parts", () => {
  it("reads web addresses and nothing else", () => {
    expect(readLink("example.com/price-list")).toMatchObject({ label: "example.com/price-list", href: "https://example.com/price-list" });
    for (const bad of ["", "price list", "nope", "javascript:alert(1)", "file:///etc/passwd"]) expect(readLink(bad)).toBeNull();
  });

  it("says what is wrong with a link", async () => {
    const onLink = vi.fn();
    const user = userEvent.setup();
    render(<DropArea onFiles={() => {}} onLink={onLink} />);
    await user.click(screen.getByRole("button", { name: "Paste a link" }));
    await user.type(screen.getByRole("textbox", { name: "Web address" }), "nope{Enter}");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a web address");
    expect(onLink).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Paste a link" })).toHaveFocus();
  });

  it("a recording says whether it is running, and a problem replaces the controls", () => {
    const on = { onCancel: vi.fn(), onPause: vi.fn(), onResume: vi.fn(), onDone: vi.fn() };
    const { rerender } = render(<RecordingBar state="paused" elapsed={65} {...on} />);
    expect(screen.getByRole("status")).toHaveTextContent("Paused");
    expect(screen.getByText("1:05")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Resume" }));
    expect(on.onResume).toHaveBeenCalled();
    rerender(<RecordingBar state="asking" elapsed={0} error="The microphone is blocked." {...on} />);
    expect(screen.getByRole("alert")).toHaveTextContent("blocked");
    expect(screen.queryByRole("button", { name: "Use this note" })).toBeNull();
  });
});

describe("home cards", () => {
  function Board() {
    const [ids, setIds] = useState(["a", "b", "c"]);
    return <CardBoard label="Home" onReorder={setIds} cards={ids.map((id) => ({ id, label: `Card ${id}`, content: <p>{id}</p> }))} />;
  }
  const order = () => within(screen.getByRole("list", { name: "Home" })).getAllByRole("listitem").map((li) => li.dataset.orderKey);

  it("cards move with the keyboard, keep the focus, and go back on Escape", async () => {
    const user = userEvent.setup();
    render(<Board />);
    screen.getByRole("button", { name: "Move Card a" }).focus();
    await user.keyboard(" {ArrowRight}{ArrowRight}");
    expect(order()).toEqual(["b", "c", "a"]);
    expect(screen.getByRole("button", { name: "Move Card a" })).toHaveFocus();
    expect(screen.getByText("Card a is now 3 of 3.")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(order()).toEqual(["a", "b", "c"]);
  });

  it("tasks can be searched, ticked off and shown in full", async () => {
    const onDone = vi.fn();
    const user = userEvent.setup();
    render(<TaskPanel limit={1} onDoneChange={onDone} tasks={[{ id: "1", title: "Print labels", who: "Asha" }, { id: "2", title: "Order tags", who: "Kabir" }]} />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Show all 2" }));
    await user.click(screen.getByRole("checkbox", { name: "Order tags" }));
    expect(onDone).toHaveBeenCalledWith("2", true);
    await user.click(screen.getByRole("button", { name: "Search" }));
    await user.type(screen.getByRole("searchbox"), "asha");
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Search" })).toBeInTheDocument();
  });
});
