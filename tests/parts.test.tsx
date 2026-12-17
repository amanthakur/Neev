import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AssistantChat, ChatThread, createMockResponder } from "../src/index.ts";

describe("message parts", () => {
  it("draws built-in kinds and passes others to renderPart", () => {
    render(
      <ChatThread
        renderPart={(p) => (p.kind === "custom" ? <p>Custom block {p.data.n}</p> : null)}
        messages={[
          {
            id: "a",
            role: "assistant",
            status: "done",
            content: "Here is the weather.",
            parts: [
              { id: "t", kind: "tool", data: { name: "Get forecast", status: "done", durationMs: 800 } },
              { id: "w", kind: "weather", data: { location: "Pune", now: { temp: 21, kind: "cloud" }, high: 24, low: 15 } },
              { id: "c", kind: "custom", data: { n: 7 } },
            ],
          },
        ]}
      />,
    );
    expect(screen.getByRole("button", { name: /Used Get forecast/ })).toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Weather in Pune" })).toBeInTheDocument();
    expect(screen.getByText("Custom block 7")).toBeInTheDocument();
  });

  it("streams parts from a responder and updates them by id", async () => {
    const respond = createMockResponder(
      {
        script: [
          { type: "part", part: { id: "s", kind: "search", data: { status: "searching", queries: [{ id: "q", text: "pune weather", status: "running" }], results: [] } } },
          { wait: 10 },
          { type: "part", part: { id: "s", kind: "search", data: { status: "done", queries: [{ id: "q", text: "pune weather", status: "done" }], results: [{ id: "r", title: "Pune forecast", url: "https://example.com" }] } } },
        ],
        text: "Mild and cloudy.",
      },
      { speed: 1 },
    );
    render(<AssistantChat respond={respond} />);
    await userEvent.type(screen.getByRole("textbox", { name: "Message" }), "Weather in Pune?{Enter}");
    await waitFor(() => expect(screen.getByRole("button", { name: /Searched 1 query, found 1 page/ })).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText("Mild and cloudy.")).toBeInTheDocument());
  });
});
