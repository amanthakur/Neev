import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { AgentAvatar, AiMark, EmptyState, NEEV_CHARACTERS, NeevCharacter, NeevIcon, NeevWordmark, VoiceOrb } from "../src/index.ts";

describe("Neev's logo", () => {
  it("uses dots for eyes when small and letters when large", () => {
    const { container, rerender } = render(<NeevIcon size={28} />);
    expect(container.querySelectorAll("circle")).toHaveLength(2);
    rerender(<NeevIcon size={64} />);
    expect(container.querySelectorAll("circle")).toHaveLength(0);
  });

  it("a link with the icon and the wordmark is read once", () => {
    render(<a href="/"><NeevIcon /><NeevWordmark /></a>);
    expect(screen.getByRole("link")).toHaveAccessibleName("Neev");
  });

  it("the assistant's mark is Neev unless you bring your own", () => {
    const { container, rerender } = render(<AiMark />);
    expect(container.firstChild).toHaveAttribute("data-neev");
    rerender(<AiMark><b>A</b></AiMark>);
    expect(container.firstChild).not.toHaveAttribute("data-neev");
  });
});

describe("Neev's characters", () => {
  it("are decoration unless they have a name, and say what they are doing", () => {
    const { container, rerender } = render(<NeevCharacter kind="pointed" />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    rerender(<NeevCharacter kind="pointed" label="Kesar" state="thinking" />);
    expect(screen.getByRole("img", { name: "Kesar, thinking" })).toBeInTheDocument();
  });

  it("all four draw in every mood", () => {
    for (const kind of NEEV_CHARACTERS)
      for (const mood of ["calm", "happy", "focused", "surprised", "asleep"] as const) {
        const { container, unmount } = render(<NeevCharacter kind={kind} mood={mood} />);
        expect(container.querySelector(".nv-character__door")).toBeTruthy();
        expect(container.querySelectorAll(mood === "happy" || mood === "asleep" ? ".nv-character__shut" : ".nv-character__pupil")).toHaveLength(2);
        unmount();
      }
  });

  it("work as agents, in voice and on empty pages", () => {
    const { container } = render(<><AgentAvatar name="Ira" shape="cusped" /><VoiceOrb state="speaking" name="Neev" /><EmptyState title="Nothing yet" icon="box" art={<NeevCharacter />} /></>);
    expect(screen.getByRole("img", { name: "Ira" }).querySelector(".nv-character")).toHaveAttribute("data-kind", "cusped");
    expect(screen.getByRole("img", { name: "Neev, speaking" }).querySelector(".nv-character__door")).toBeTruthy();
    expect(container.querySelector(".nv-empty__icon")).toBeNull();
  });
});
