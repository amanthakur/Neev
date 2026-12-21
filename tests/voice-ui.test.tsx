import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AudioMessage, PushToTalk, VoiceOrb, VoiceRecorder, Waveform } from "../src";
import { axeViolations } from "./a11y";

describe("VoiceOrb", () => {
  it("names the agent and what it's doing", async () => {
    const { container, rerender } = render(<VoiceOrb state="listening" name="Neev" />);
    expect(screen.getByRole("img", { name: "Neev, listening" })).toBeInTheDocument();
    rerender(<VoiceOrb state="speaking" name="Neev" showLabel />);
    expect(screen.getByRole("img", { name: "Neev, speaking" })).toBeInTheDocument();
    expect(screen.getByText("Speaking")).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Waveform", () => {
  it("is a scrubber with time in words, moved by keys", () => {
    const onSeek = vi.fn();
    render(<Waveform peaks={[0.2, 0.8, 0.5]} progress={0.5} duration={40} onSeek={onSeek} label="Position" />);
    const s = screen.getByRole("slider", { name: "Position" });
    expect(s).toHaveAttribute("aria-valuetext", "0:20 of 0:40");
    fireEvent.keyDown(s, { key: "ArrowRight" });
    expect(onSeek).toHaveBeenCalledWith(0.55);
    fireEvent.keyDown(s, { key: "Home" });
    expect(onSeek).toHaveBeenCalledWith(0);
  });
});

describe("AudioMessage", () => {
  it("plays, changes speed, and shows the transcript", async () => {
    const { container } = render(<AudioMessage src="blob:x" duration={12} peaks={[0.3, 0.6]} transcript="Restock the indigo stoles." />);
    expect(screen.getByRole("group", { name: "Voice message" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Speed 1 times/ }));
    expect(screen.getByRole("button", { name: /Speed 1.5 times/ })).toBeInTheDocument();
    expect(screen.getByText("Restock the indigo stoles.")).not.toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Show transcript" }));
    expect(screen.getByText("Restock the indigo stoles.")).toBeVisible();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("PushToTalk", () => {
  it("talks while held, and a quick tap leaves it on until tapped again", () => {
    const onStart = vi.fn();
    const onEnd = vi.fn();
    const { rerender } = render(<PushToTalk active={false} onStart={onStart} onEnd={onEnd} />);
    const b = screen.getByRole("button", { name: "Hold to talk" });
    fireEvent.keyDown(b, { key: " " });
    expect(onStart).toHaveBeenCalledOnce();
    fireEvent.keyUp(b, { key: " " }); // a quick tap: stays on
    expect(onEnd).not.toHaveBeenCalled();
    rerender(<PushToTalk active onStart={onStart} onEnd={onEnd} />);
    fireEvent.keyDown(screen.getByRole("button", { pressed: true }), { key: " " });
    expect(onEnd).toHaveBeenCalledOnce();
  });
});

describe("VoiceRecorder", () => {
  it("starts ready to record, and says when a browser can't", () => {
    render(<VoiceRecorder onSave={() => {}} maxSeconds={60} />);
    expect(screen.getByRole("region", { name: "Voice note" })).toBeInTheDocument();
    expect(screen.getByText("This browser can’t record audio. Try a recent Chrome, Edge, Safari or Firefox.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Record" })).toBeDisabled();
  });
});
