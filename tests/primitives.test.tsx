import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Bleed, Box, FocusRing, Grid, GridItem, Heading, Hide, Inline, Link, MetricText, Portal, Pressable, Show, Stack, Text, VisuallyHidden } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("primitives", () => {
  it("Box maps spacing, surfaces, radius and the matching shadow to tokens", () => {
    render(
      <Box data-testid="b" padding="l" paddingInline="2xl" background="raised" radius="lg" border as="section">
        Hi
      </Box>,
    );
    const b = screen.getByTestId("b");
    expect(b.tagName).toBe("SECTION");
    expect(b.style.padding).toBe("var(--nv-space-l)");
    expect(b.style.paddingInline).toBe("var(--nv-space-2xl)");
    expect(b.style.background).toBe("var(--nv-surface-raised)");
    expect(b.style.boxShadow).toBe("var(--nv-shadow-raised)");
    expect(b.style.borderRadius).toBe("var(--nv-radius-lg)");
  });

  it("Stack and Inline set gaps; Inline separators are hidden from screen readers", () => {
    const { container } = render(
      <Stack gap="m" data-testid="s">
        <Inline gap="s" separator="·" data-testid="i">
          <span>One</span>
          <span>Two</span>
          <span>Three</span>
        </Inline>
      </Stack>,
    );
    expect(screen.getByTestId("s").style.gap).toBe("var(--nv-space-m)");
    const seps = container.querySelectorAll(".nv-inline__sep");
    expect(seps).toHaveLength(2);
    seps.forEach((s) => expect(s).toHaveAttribute("aria-hidden", "true"));
  });

  it("Grid and GridItem write a custom property per breakpoint", () => {
    render(
      <Grid columns={{ base: 1, md: 3 }} gap="l" data-testid="g">
        <GridItem span={{ base: "full", md: 2 }} data-testid="gi">A</GridItem>
      </Grid>,
    );
    const g = screen.getByTestId("g");
    expect(g.style.getPropertyValue("--nv-cols-base")).toBe("repeat(1, minmax(0, 1fr))");
    expect(g.style.getPropertyValue("--nv-cols-md")).toBe("repeat(3, minmax(0, 1fr))");
    expect(screen.getByTestId("gi").style.getPropertyValue("--nv-span-base")).toBe("1 / -1");
  });

  it("Bleed uses negative space", () => {
    render(<Bleed inline="l" data-testid="bl">x</Bleed>);
    expect(screen.getByTestId("bl").style.marginInline).toBe("var(--nv-space-neg-l)");
  });

  it("Heading picks its tag from its size unless told otherwise", () => {
    render(
      <>
        <Heading size="2xl">Page</Heading>
        <Heading size="md">Section</Heading>
        <Heading size="md" as="h2">Override</Heading>
      </>,
    );
    expect(screen.getByRole("heading", { name: "Page", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Section", level: 3 })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Override", level: 2 })).toBeInTheDocument();
  });

  it("Text, MetricText and VisuallyHidden render text with the right hooks", () => {
    render(
      <>
        <Text as="p" size="sm" tone="muted" maxLines={2}>Fine print</Text>
        <MetricText size="lg">₹4,82,300</MetricText>
        <VisuallyHidden>Only for screen readers</VisuallyHidden>
      </>,
    );
    const t = screen.getByText("Fine print");
    expect(t.tagName).toBe("P");
    expect(t).toHaveAttribute("data-tone", "muted");
    expect(t).toHaveAttribute("data-clamp");
    expect(screen.getByText("₹4,82,300")).toHaveAttribute("data-size", "lg");
    expect(screen.getByText("Only for screen readers")).toHaveClass("nv-sr-only");
  });

  it("Link says when it opens a new tab", async () => {
    const { container } = render(
      <p>
        Read the <Link href="https://example.com" external>dye guide</Link>.
      </p>,
    );
    const link = screen.getByRole("link", { name: "dye guide, opens in a new tab" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer noopener");
    expect(await axeViolations(container)).toEqual([]);
  });

  it("Pressable is a real button; FocusRing adds the ring class", () => {
    render(
      <>
        <Pressable background="raised">Open order</Pressable>
        <FocusRing>
          <div tabIndex={0} className="mine">Custom</div>
        </FocusRing>
      </>,
    );
    expect(screen.getByRole("button", { name: "Open order" })).toHaveAttribute("type", "button");
    expect(screen.getByText("Custom")).toHaveClass("mine", "nv-focus-ring");
  });

  it("Portal renders into body; Show and Hide mark their breakpoints", () => {
    render(
      <div data-testid="host">
        <Portal>
          <p>Floating</p>
        </Portal>
        <Show above="md">Wide</Show>
        <Hide below="sm">Not tiny</Hide>
      </div>,
    );
    expect(screen.getByText("Floating").parentElement).toBe(document.body);
    expect(screen.getByText("Wide")).toHaveAttribute("data-above", "md");
    expect(screen.getByText("Not tiny")).toHaveAttribute("data-below", "sm");
  });
});
