import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AttachmentTray, ChatComposer, PromptLibrary, Questionnaire, WebSearch, WorkingIndicator } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("WebSearch", () => {
  it("shows the searches and the pages found", async () => {
    const { container } = render(
      <WebSearch
        status="done"
        defaultOpen
        queries={[{ id: "1", text: "block print care", status: "done" }]}
        results={[{ id: "a", title: "Caring for hand block prints", url: "https://www.example.org/care", snippet: "Wash cold." }]}
      />,
    );
    expect(screen.getByRole("button", { name: /Searched 1 query, found 1 page/ })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: /Caring for hand block prints example.org/ })).toHaveAttribute("target", "_blank");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Questionnaire", () => {
  it("steps through questions and sends the answers, including Something else", async () => {
    const send = vi.fn();
    const { container } = render(
      <Questionnaire
        title="A few details first"
        onSubmit={send}
        onSkip={() => {}}
        questions={[
          { id: "range", prompt: "Which months?", type: "single", options: [{ value: "dec", label: "December" }, { value: "q4", label: "October to December" }] },
          { id: "split", prompt: "Split it by?", type: "multiple", allowOther: true, options: [{ value: "channel", label: "Channel" }, { value: "city", label: "City" }] },
        ]}
      />,
    );
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.click(screen.getByRole("radio", { name: "December" }));
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("2 of 2")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", { name: "City" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Something else" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Your answer" }), "Fabric");
    await userEvent.click(screen.getByRole("button", { name: "Send answers" }));
    expect(send).toHaveBeenCalledWith({ range: "dec", split: ["city", "Fabric"] });
    expect(screen.getByRole("status")).toHaveTextContent("Answers sent.");
  });
});

describe("AttachmentTray and WorkingIndicator", () => {
  it("lists files with progress and removes them", async () => {
    const remove = vi.fn();
    const { container } = render(
      <>
        <AttachmentTray onRemove={remove} items={[{ id: "1", name: "stock.csv", size: 2048, status: "uploading", progress: 0.4 }]} />
        <WorkingIndicator label="Reading 3 files" onStop={() => {}} />
      </>,
    );
    expect(screen.getByRole("progressbar", { name: "Uploading stock.csv" })).toHaveAttribute("aria-valuenow", "40");
    await userEvent.click(screen.getByRole("button", { name: "Remove stock.csv" }));
    expect(remove).toHaveBeenCalledWith("1");
    expect(screen.getByRole("status")).toHaveTextContent("Reading 3 files");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("PromptLibrary", () => {
  it("searches and picks", async () => {
    const pick = vi.fn();
    render(<PromptLibrary onPick={pick} prompts={[{ id: "a", title: "Weekly summary", prompt: "Summarise this week", category: "Reports" }, { id: "b", title: "Reply to a customer", prompt: "Draft a kind reply", category: "Support" }]} />);
    await userEvent.type(screen.getByRole("searchbox"), "reply");
    expect(screen.queryByRole("button", { name: /Weekly summary/ })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /Reply to a customer/ }));
    expect(pick).toHaveBeenCalledWith(expect.objectContaining({ id: "b" }));
  });
});

describe("ChatComposer slash commands", () => {
  it("opens on /, moves with arrows and inserts the command", async () => {
    const { container } = render(
      <ChatComposer
        onSend={() => {}}
        commands={[
          { id: "sum", label: "summarise", description: "Sum up the thread", insert: "Summarise this conversation in 5 bullets." },
          { id: "tr", label: "translate", description: "Into Hindi", insert: "Translate the last answer into Hindi." },
        ]}
      />,
    );
    const box = screen.getByRole("textbox", { name: "Message" });
    await userEvent.type(box, "/");
    const list = screen.getByRole("listbox", { name: "Commands" });
    expect(within(list).getAllByRole("option")).toHaveLength(2);
    await userEvent.keyboard("{ArrowDown}");
    expect(within(list).getByRole("option", { name: /translate/ })).toHaveAttribute("aria-selected", "true");
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.keyboard("{Enter}");
    expect(box).toHaveValue("Translate the last answer into Hindi.");
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});
