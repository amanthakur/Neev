import { describe, expect, it } from "vitest";
import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NotificationMatrix, type NotificationValue } from "../src/index.ts";
import { axeViolations } from "./a11y";

const DEFAULTS: NotificationValue = { paid: { email: true }, signin: {} };
function Matrix() {
  const [v, setV] = useState<NotificationValue>(structuredClone(DEFAULTS));
  return (
    <NotificationMatrix
      value={v}
      onChange={setV}
      defaults={DEFAULTS}
      channels={[{ id: "email", label: "Email" }, { id: "push", label: "Push" }]}
      groups={[
        { title: "Billing", events: [{ id: "paid", label: "Invoice paid" }] },
        { title: "Security", events: [{ id: "signin", label: "New sign-in", locked: ["email"] }] },
      ]}
    />
  );
}

describe("NotificationMatrix", () => {
  it("toggles channels, keeps locked ones on, counts and resets", async () => {
    const { container } = render(<Matrix />);
    expect(screen.getByRole("status")).toHaveTextContent("On 2 of 2 notifications");
    const locked = screen.getByRole("switch", { name: "New sign-in by Email, always on" });
    expect(locked).toBeDisabled();
    expect(locked).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("switch", { name: "Invoice paid by Email" }));
    expect(screen.getByRole("status")).toHaveTextContent("On 1 of 2 notifications");
    await userEvent.click(screen.getByRole("button", { name: "Reset to defaults" }));
    expect(screen.getByRole("switch", { name: "Invoice paid by Email" })).toHaveAttribute("aria-checked", "true");
    expect(screen.queryByRole("button", { name: "Reset to defaults" })).toBeNull();
    expect(await axeViolations(container)).toEqual([]);
  });
});
