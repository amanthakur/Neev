import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tabs, TabsList, TabsPanel, TabsTrigger, TreeView } from "../src/index.ts";

const tabs = (dir: "ltr" | "rtl") => (
  <div style={{ direction: dir }}>
    <Tabs defaultValue="a">
      <TabsList aria-label="Orders">
        <TabsTrigger value="a">New</TabsTrigger>
        <TabsTrigger value="b">Packed</TabsTrigger>
        <TabsTrigger value="c">Sent</TabsTrigger>
      </TabsList>
      <TabsPanel value="a">1</TabsPanel>
      <TabsPanel value="b">2</TabsPanel>
      <TabsPanel value="c">3</TabsPanel>
    </Tabs>
  </div>
);

describe("right to left", () => {
  it.each([["ltr", "{ArrowRight}"], ["rtl", "{ArrowLeft}"]] as const)("moves to the next tab in %s with %s", async (dir, key) => {
    render(tabs(dir));
    await userEvent.click(screen.getByRole("tab", { name: "New" }));
    await userEvent.keyboard(key);
    expect(screen.getByRole("tab", { name: "Packed" })).toHaveFocus();
  });
  it("opens a branch with the arrow that points into it", async () => {
    render(
      <div style={{ direction: "rtl" }}>
        <TreeView label="Files" items={[{ id: "a", label: "Photos", children: [{ id: "b", label: "Quilt" }] }]} />
      </div>,
    );
    screen.getAllByRole("treeitem")[0].focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getAllByRole("treeitem")[0]).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getAllByRole("treeitem")[0]).toHaveAttribute("aria-expanded", "false");
  });
});
