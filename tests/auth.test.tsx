import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Field, PasswordInput, PasswordStrength, ResendCode, scorePassword } from "../src";
import { axeViolations } from "./a11y";

afterEach(() => vi.useRealTimers());

describe("PasswordInput", () => {
  it("starts hidden, reveals on Show, and keeps the label linked", async () => {
    const { container } = render(
      <Field label="Password">
        <PasswordInput />
      </Field>,
    );
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    expect(input).toHaveAttribute("autocomplete", "current-password");
    await userEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("scorePassword and PasswordStrength", () => {
  it("scores short, personal, common and good passwords", () => {
    expect(scorePassword("short").label).toBe("Too short");
    expect(scorePassword("meera-studio-2026", ["meera"]).label).toBe("Weak");
    expect(scorePassword("password12345").label).toBe("Weak");
    expect(scorePassword("copper kettle river").score).toBeGreaterThanOrEqual(3);
    expect(scorePassword("copper kettle river lamp").label).toBe("Strong");
  });
  it("shows the meter and a tip", () => {
    render(<PasswordStrength value="abc" />);
    expect(screen.getByRole("meter", { name: "Password strength" })).toHaveAttribute("aria-valuetext", "Too short");
    expect(screen.getByText("Add 9 more characters.")).toBeInTheDocument();
  });
});

describe("ResendCode", () => {
  it("waits, then sends and waits again", async () => {
    vi.useFakeTimers();
    const onResend = vi.fn();
    render(<ResendCode onResend={onResend} seconds={30} destination="meera@neevstudio.in" />);
    expect(screen.getByText(/Send a new code in/)).toHaveTextContent("0:30");
    await act(async () => {
      vi.advanceTimersByTime(31_000);
    });
    const button = screen.getByRole("button", { name: "Send a new code" });
    await act(async () => {
      button.click();
    });
    expect(onResend).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toHaveTextContent("New code sent to meera@neevstudio.in.");
    expect(screen.getByText(/Send a new code in/)).toBeInTheDocument();
  });
});
