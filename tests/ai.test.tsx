import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
  AiLabel,
  AiRules,
  ApprovalCard,
  AssistantChat,
  ChatComposer,
  ChatThread,
  Chatbot,
  Confidence,
  Markdown,
  PromptSuggestions,
  createMockResponder,
  useChat,
  type ChatChunk,
  type Responder,
} from "../src/index.ts";
import { axeViolations } from "./a11y";

const quick = (text: string, extra: Partial<Parameters<typeof createMockResponder>[0] & object> = {}) =>
  createMockResponder({ text, ...extra }, { speed: 0 });

describe("Markdown", () => {
  it("renders blocks and inline marks, and never runs HTML or unsafe links", () => {
    const { container } = render(
      <Markdown sources={[{ id: "a", title: "Clause 9.2", url: "https://example.com/msa" }]}>
        {"## Renewal\n\nIt renews on **12 March** [1].\n\n- one\n- `two`\n\n```ts\nconst x = 1;\n```\n\n<script>alert(1)</script> [bad](javascript:alert(1))"}
      </Markdown>,
    );
    expect(screen.getByRole("heading", { name: "Renewal" })).toBeInTheDocument();
    expect(screen.getByText("12 March").tagName).toBe("STRONG");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Source 1: Clause 9.2" })).toHaveAttribute("href", "https://example.com/msa");
    expect(screen.getByText("const x = 1;")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /copy/i })).toBeInTheDocument();
    expect(container.querySelector("script")).toBeNull();
    expect(screen.queryByRole("link", { name: "bad" })).toBeNull();
    expect(container.textContent).toContain("<script>alert(1)</script>");
  });

  it("renders tables and multi-paragraph quotes", () => {
    render(<Markdown>{"> First.\n>\n> Second.\n\n| Line | Orders |\n| --- | ---: |\n| Quilts | **62** |\n| Throws | 48 |"}</Markdown>);
    expect(screen.getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["Line", "Orders"]);
    expect(screen.getAllByRole("row")).toHaveLength(3);
    expect(screen.getByText("62").tagName).toBe("STRONG");
    expect(screen.getByText("First.").tagName).toBe("P");
    expect(screen.getByText("Second.").tagName).toBe("P");
  });

  it("shows a code block that is still streaming", () => {
    render(<Markdown>{"```js\nlet a = 1;"}</Markdown>);
    expect(screen.getByText("let a = 1;")).toBeInTheDocument();
  });
});

function Harness({ respond }: { respond: Responder }) {
  const chat = useChat({ respond });
  return (
    <div>
      <ChatThread messages={chat.messages} activity={chat.activity} onRetry={chat.retry} onEdit={chat.edit} onFeedback={chat.setFeedback} />
      <ChatComposer onSend={chat.send} busy={chat.status === "streaming"} onStop={chat.stop} />
      <span data-testid="status">{chat.status}</span>
    </div>
  );
}

describe("useChat with the thread and composer", () => {
  it("sends with Enter, streams a reply, and announces it when complete", async () => {
    const { container } = render(<Harness respond={quick("Hello **there**.")} />);
    const box = screen.getByRole("textbox", { name: "Message" });
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    await userEvent.type(box, "Hi{Shift>}{Enter}{/Shift}again");
    expect(box).toHaveValue("Hi\nagain");
    await userEvent.keyboard("{Enter}");
    expect(box).toHaveValue("");
    expect(screen.getByRole("article", { name: "You said" })).toHaveTextContent("Hi again");
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("idle"));
    expect(screen.getByRole("article", { name: "Assistant said" })).toHaveTextContent("Hello there.");
    await waitFor(() => expect(screen.getByText(/Assistant replied: Hello there\./)).toBeInTheDocument());
    expect(await axeViolations(container)).toEqual([]);
  });

  it("stops a streaming reply with the Stop button", async () => {
    let release!: () => void;
    const slow: Responder = async function* (_m, { signal }): AsyncIterable<ChatChunk> {
      yield "Part one. ";
      await new Promise<void>((resolve) => {
        release = resolve;
        signal.addEventListener("abort", () => resolve());
      });
      yield "Part two.";
    };
    render(<Harness respond={slow} />);
    await userEvent.type(screen.getByRole("textbox", { name: "Message" }), "Go{Enter}");
    await screen.findByText("Part one.");
    await userEvent.click(screen.getByRole("button", { name: "Stop answering" }));
    await waitFor(() => expect(screen.getByText("You stopped this answer.")).toBeInTheDocument());
    release?.();
    expect(screen.queryByText(/Part two/)).toBeNull();
  });

  it("shows errors with a way to try again, and retry asks again", async () => {
    let calls = 0;
    const flaky: Responder = async () => {
      calls++;
      if (calls === 1) throw new Error("The model is busy. Try again in a moment.");
      return "Second time lucky.";
    };
    render(<Harness respond={flaky} />);
    await userEvent.type(screen.getByRole("textbox", { name: "Message" }), "Hello{Enter}");
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("The model is busy");
    await userEvent.click(within(alert).getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Second time lucky.")).toBeInTheDocument();
    expect(screen.getAllByRole("article", { name: "Assistant said" })).toHaveLength(1);
  });

  it("edits a sent message and replaces what came after", async () => {
    const echo = createMockResponder((m) => ({ text: `You said ${m[m.length - 1].content}` }), { speed: 0 });
    render(<Harness respond={echo} />);
    await userEvent.type(screen.getByRole("textbox", { name: "Message" }), "apples{Enter}");
    await screen.findByText("You said apples");
    await userEvent.click(screen.getByRole("button", { name: "Edit message" }));
    const edit = screen.getByRole("textbox", { name: "Edit your message" });
    await userEvent.clear(edit);
    await userEvent.type(edit, "pears");
    await userEvent.click(within(edit.closest("form") ?? document.body).getByRole("button", { name: "Send" }));
    expect(await screen.findByText("You said pears")).toBeInTheDocument();
    expect(screen.queryByText("You said apples")).toBeNull();
  });

  it("shows reasoning, steps and sources, and acknowledges feedback", async () => {
    const rich = createMockResponder(
      {
        text: "It renews on 12 March [1].",
        reasoning: "Look for the renewal clause.",
        steps: [{ id: "s", label: "Reading the contract" }],
        sources: [{ id: "x", title: "Northwind MSA", meta: "Clause 9.2", excerpt: "renews on 12 March", highlight: "12 March" }],
      },
      { speed: 0 },
    );
    render(<Harness respond={rich} />);
    await userEvent.type(screen.getByRole("textbox", { name: "Message" }), "When?{Enter}");
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("idle"));
    expect(screen.getByRole("list", { name: "Steps" })).toHaveTextContent("Reading the contract");
    expect(screen.getByRole("button", { name: /Thought for|Reasoning/ })).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(screen.getByRole("button", { name: "1 source" }));
    expect(screen.getByRole("region", { name: /source/ })).toHaveTextContent("Northwind MSA");
    expect(screen.getByText("12 March", { selector: "mark" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Good answer" }));
    expect(screen.getByRole("button", { name: "Good answer" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Thanks for the feedback")).toBeInTheDocument();
  });
});

describe("Chatbot", () => {
  it("opens beside the page, sends a suggestion, and returns focus when closed", async () => {
    const { container } = render(
      <Chatbot respond={quick("Orders ship in 2 days.")} title="Ask Indigo" suggestions={[{ prompt: "When will my order ship?" }]} limits={["Can’t change payments"]} />,
    );
    const launcher = screen.getByRole("button", { name: "Ask AI" });
    await userEvent.click(launcher);
    const panel = screen.getByRole("dialog", { name: "Ask Indigo" });
    expect(within(panel).getByRole("textbox")).toHaveFocus();
    expect(within(panel).getByText("Can’t change payments")).toBeInTheDocument();
    await userEvent.click(within(panel).getByRole("button", { name: /When will my order ship/ }));
    expect(await within(panel).findByText("Orders ship in 2 days.")).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Ask AI" })).toHaveFocus();
  });
});

describe("AssistantChat", () => {
  it("passes the chosen model, keeps a history, and starts new chats", async () => {
    const seen: (string | undefined)[] = [];
    const respond: Responder = async (_m, { model }) => {
      seen.push(model);
      return "Here is a summary.";
    };
    render(
      <AssistantChat
        respond={respond}
        models={[{ id: "fast", label: "Fast" }, { id: "deep", label: "Deep" }]}
        suggestions={[{ prompt: "Summarise my week" }]}
      />,
    );
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Model" }), "deep");
    await userEvent.click(screen.getByRole("button", { name: /Summarise my week/ }));
    expect(await screen.findByText("Here is a summary.")).toBeInTheDocument();
    expect(seen).toEqual(["deep"]);
    const history = screen.getAllByRole("navigation", { name: "Chats" })[0];
    await waitFor(() => expect(within(history).getByRole("button", { name: "Summarise my week" })).toHaveAttribute("aria-current", "page"));
    await userEvent.click(within(history).getByRole("button", { name: "New chat" }));
    expect(screen.getByRole("heading", { level: 2, name: "What can I help with?" })).toBeInTheDocument();
    await userEvent.click(within(history).getByRole("button", { name: "Summarise my week" }));
    expect(screen.getByText("Here is a summary.")).toBeInTheDocument();
  });
});

describe("Trust parts", () => {
  it("approval card asks, warns when it can't be undone, and says what happened", async () => {
    function Demo() {
      const [state, setState] = useState<"pending" | "approved" | "rejected">("pending");
      return (
        <ApprovalCard title="Send 3 renewal reminders" risk="irreversible" state={state} onApprove={() => setState("approved")} onReject={() => setState("rejected")} approvedMessage="Sent to 3 customers.">
          To: Ananya, Kabir, Meera
        </ApprovalCard>
      );
    }
    const { container } = render(<Demo />);
    const card = screen.getByRole("region", { name: "Send 3 renewal reminders" });
    expect(card).toHaveTextContent("You can’t undo this");
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(screen.getByRole("status")).toHaveTextContent("Sent to 3 customers.");
  });

  it("confidence says the level in words; the AI label explains itself", () => {
    render(
      <>
        <Confidence level="low" reason="Only one source mentions this." />
        <AiLabel />
      </>,
    );
    expect(screen.getByText("Not sure")).toBeInTheDocument();
    expect(screen.getByLabelText(/AI\. Made with AI/)).toBeInTheDocument();
  });

  it("prompt suggestions send their prompt", async () => {
    const pick = vi.fn();
    render(<PromptSuggestions suggestions={[{ prompt: "Summarise this contract", icon: "doc" }]} onPick={pick} />);
    await userEvent.click(screen.getByRole("button", { name: "Summarise this contract" }));
    expect(pick).toHaveBeenCalledWith("Summarise this contract");
  });

  it("AI rules show four named panels and pass axe", async () => {
    const { container } = render(<AiRules />);
    for (const name of ["Show the source", "Design for being wrong", "Keep people in charge", "Teach by example"]) {
      expect(screen.getByRole("heading", { name })).toBeInTheDocument();
    }
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("textStreamResponder", () => {
  it("posts the conversation and streams the text back", async () => {
    const { textStreamResponder } = await import("../src/index.ts");
    const body = new ReadableStream({
      start(c) {
        c.enqueue(new TextEncoder().encode("Hel"));
        c.enqueue(new TextEncoder().encode("lo"));
        c.close();
      },
    });
    const fetchMock = vi.fn(async () => new Response(body, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const out: string[] = [];
    const stream = textStreamResponder({ url: "/api/chat", body: { model: "fast" } })([{ id: "1", role: "user", content: "Hi" }], { signal: new AbortController().signal });
    for await (const c of stream as AsyncIterable<ChatChunk>) out.push(c as string);
    expect(out.join("")).toBe("Hello");
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({ model: "fast", messages: [{ role: "user", content: "Hi" }] });
    vi.unstubAllGlobals();
    await act(async () => {});
  });
});

describe("Generative parts", () => {
  it("generating border is busy only while active", async () => {
    const { GeneratingBorder } = await import("../src/index.ts");
    const { rerender, container } = render(
      <GeneratingBorder active>
        <p>Draft</p>
      </GeneratingBorder>,
    );
    const box = container.querySelector(".nv-ai-border")!;
    expect(box).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("AI is writing")).toBeInTheDocument();
    rerender(
      <GeneratingBorder active={false}>
        <p>Draft</p>
      </GeneratingBorder>,
    );
    expect(box).not.toHaveAttribute("aria-busy");
    expect(screen.queryByText("AI is writing")).toBeNull();
  });

  it("AI button, skill tag and suggestion", async () => {
    const { AiButton, AiSkillTag, AiSuggestion } = await import("../src/index.ts");
    const accept = vi.fn();
    const discard = vi.fn();
    const off = vi.fn();
    const { container } = render(
      <>
        <AiButton working>Summarise</AiButton>
        <AiSkillTag onRemove={off}>Search orders</AiSkillTag>
        <AiSuggestion title="Shorter description" original="A very long description." onAccept={accept} onDiscard={discard} onRetry={() => {}}>
          Hand-printed in Bagru.
        </AiSuggestion>
      </>,
    );
    expect(screen.getByRole("button", { name: "Summarise" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Summarise" })).toHaveAttribute("aria-busy", "true");
    await userEvent.click(screen.getByRole("button", { name: "Turn off Search orders" }));
    expect(off).toHaveBeenCalled();
    const s = screen.getByRole("region", { name: "Shorter description" });
    expect(within(s).getByText("A very long description.").tagName).toBe("DEL");
    await userEvent.click(within(s).getByRole("button", { name: "Use this" }));
    expect(accept).toHaveBeenCalled();
    await userEvent.click(within(s).getByRole("button", { name: "Discard" }));
    expect(discard).toHaveBeenCalled();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("the clear AI parts", () => {
  it("approval facts are a list of terms, and go once it is decided", () => {
    const { container } = render(<ApprovalCard title="Order 40 bedsheets?" facts={[{ label: "Total", value: "₹92,000" }]} />);
    expect(container.querySelector("dt")).toHaveTextContent("Total");
    expect(container.querySelector("dd")).toHaveTextContent("₹92,000");
  });
});
