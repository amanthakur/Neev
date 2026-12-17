import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AgentBuilder, PlacesCard, StockCard, UsageLimit, WeatherCard, type AgentConfig } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("UsageLimit", () => {
  it("is a meter that says what is left, and what happens when it runs out", async () => {
    const { container, rerender } = render(<UsageLimit label="Messages" used={20} limit={50} resets="at 4:00 pm" />);
    expect(screen.getByRole("meter", { name: "Messages" })).toHaveAttribute("aria-valuetext", "20 of 50 used");
    expect(container).toHaveTextContent("30 left, resets at 4:00 pm.");
    expect(await axeViolations(container)).toEqual([]);
    rerender(<UsageLimit label="Messages" used={50} limit={50} resets="at 4:00 pm" action={<button>Upgrade</button>} />);
    expect(container).toHaveTextContent("You’ve used all 50. More at 4:00 pm.");
    expect(screen.getByRole("button", { name: "Upgrade" })).toBeInTheDocument();
  });
});

function Builder({ onSave }: { onSave: () => void }) {
  const [v, setV] = useState<AgentConfig>({ name: "", description: "", instructions: "", model: "fast", tools: [], starters: [] });
  return (
    <AgentBuilder
      value={v}
      onChange={setV}
      onSave={onSave}
      models={[{ id: "fast", label: "Neev Fast" }, { id: "deep", label: "Neev Deep" }]}
      tools={[{ id: "web", label: "Web search", description: "Look things up online", icon: "globe" }]}
    />
  );
}

describe("AgentBuilder", () => {
  it("asks for a name and instructions before saving", async () => {
    const save = vi.fn();
    const { container } = render(<Builder onSave={save} />);
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "Save agent" }));
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Give the agent a name.");
    await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "Stock helper");
    await userEvent.type(screen.getByRole("textbox", { name: "Instructions" }), "Check stock daily.");
    await userEvent.click(screen.getByRole("checkbox", { name: /Web search/ }));
    await userEvent.type(screen.getByRole("textbox", { name: "Conversation starters" }), "What is low?{Enter}");
    expect(screen.getByRole("button", { name: "Remove What is low?" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Save agent" }));
    expect(save).toHaveBeenCalled();
  });
});

describe("Answer cards", () => {
  it("weather reads in words", async () => {
    const { container } = render(
      <WeatherCard
        location="Jaipur"
        now={{ temp: 24, kind: "sun", feelsLike: 25 }}
        high={27}
        low={11}
        hourly={[{ time: "Now", temp: 24, kind: "sun" }, { time: "5 pm", temp: 22, kind: "cloud-sun" }]}
        daily={[{ day: "Fri", high: 27, low: 11, kind: "sun" }, { day: "Sat", high: 25, low: 12, kind: "cloud" }]}
      />,
    );
    const card = screen.getByRole("article", { name: "Weather in Jaipur" });
    expect(card).toHaveTextContent("Clear. High 27°, low 11°, feels like 25°.");
    expect(within(card).getByRole("list", { name: "This week" })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
  it("stock switches range and describes the chart", async () => {
    const { container } = render(
      <StockCard symbol="NEEV" name="Neev Textiles" locale="en-IN" series={{ "1D": [100, 102, 101], "1M": [90, 95, 101] }} stats={[{ label: "Open", value: "₹100" }]} source="Delayed 15 minutes" />,
    );
    expect(screen.getByRole("img", { name: /NEEV over 1D: from ₹100.00 to ₹101.00/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "1M" }));
    expect(container).toHaveTextContent(/Up ₹11.00 \(12.22%\) over 1M/);
    expect(await axeViolations(container)).toEqual([]);
  });
  it("places list is the way in", async () => {
    const { container } = render(
      <PlacesCard
        title="Cafés near Bandra"
        places={[
          { id: "a", name: "Indigo Deli", rating: 4.4, reviews: 820, category: "Café", distance: "600 m", open: true, lat: 19.06, lng: 72.83 },
          { id: "b", name: "Bombay Brew", rating: 4.1, lat: 19.05, lng: 72.84, href: "https://maps.example.com/b" },
        ]}
      />,
    );
    const b = screen.getByRole("button", { name: /Bombay Brew/ });
    await userEvent.click(b);
    expect(b).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("link", { name: "Directions to Bombay Brew (opens in a new tab)" })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});
