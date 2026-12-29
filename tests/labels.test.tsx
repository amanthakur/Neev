import { readFileSync, readdirSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { Badge, CloseButton, Dialog, DialogContent, KeybindingHint, LabelsProvider, Pagination, StatCard, useLabels } from "../src/index.ts";

const FRENCH = { Close: "Fermer", "Remove {name}": "Retirer {name}", "Next page": "Page suivante", "vs last period": "par rapport à avant", Command: "Commande" };

describe("LabelsProvider", () => {
  it("puts built-in words in another language and leaves the rest in English", () => {
    render(
      <LabelsProvider labels={FRENCH}>
        <CloseButton onClick={() => {}} />
        <Badge onRemove={() => {}}>Indigo</Badge>
        <Pagination page={1} total={3} onChange={() => {}} />
        <StatCard label="Orders" value="12" change={3} />
        <KeybindingHint keys="Mod+K" />
        <Dialog defaultOpen>
          <DialogContent title="Order">Text</DialogContent>
        </Dialog>
      </LabelsProvider>,
    );
    expect(screen.getAllByRole("button", { name: "Fermer", hidden: true })).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Retirer Indigo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page suivante" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeInTheDocument();
    expect(screen.getByText("par rapport à avant")).toBeInTheDocument();
    expect(screen.getByText("Commande K")).toBeInTheDocument();
  });

  it("takes a function where words depend on a number, and an inner provider adds to the outer one", () => {
    function Count({ count }: { count: number }) {
      const say = useLabels();
      return (
        <p>
          {say("{count} places", { count })}, {say("Close")}
        </p>
      );
    }
    render(
      <LabelsProvider labels={{ Close: "बंद करें" }}>
        <LabelsProvider labels={{ "{count} places": ({ count }) => (Number(count) > 5 ? "viele Orte" : `${count} Orte`) }}>
          <Count count={3} />
          <Count count={9} />
        </LabelsProvider>
      </LabelsProvider>,
    );
    expect(screen.getByText("3 Orte, बंद करें")).toBeInTheDocument();
    expect(screen.getByText("viele Orte, बंद करें")).toBeInTheDocument();
  });

  it("lists every text for translators", () => {
    const list = Object.keys(JSON.parse(readFileSync("dist/labels.json", "utf8")));
    expect(list).toEqual(expect.arrayContaining(["Close", "Next month", "Remove {name}", "Skip to content", "due today"]));
  });

  it("finds no fixed text in the components", () => {
    // Sample content and the name of the product: nothing an app shows as its own.
    const sample = new Set(["rules.tsx", "brand.tsx", "block-print.tsx"]);
    const spoken = /^(aria-label|aria-roledescription|aria-valuetext|title|label|placeholder|alt|summary|description|hint|valueText)$/;
    const found: string[] = [];
    for (const dir of ["src/components", "src/ai"])
      for (const file of readdirSync(dir).filter((f) => f.endsWith(".tsx") && !sample.has(f))) {
        const source = ts.createSourceFile(file, readFileSync(`${dir}/${file}`, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
        const visit = (n: ts.Node) => {
          if (ts.isJsxText(n) && /[A-Za-z]{2}/.test(n.text)) found.push(`${file}: ${n.text.trim()}`);
          if (ts.isJsxAttribute(n) && spoken.test(n.name.getText()) && n.initializer && ts.isStringLiteral(n.initializer) && !n.initializer.text.startsWith("example.com") && /[A-Za-z]{2}/.test(n.initializer.text)) found.push(`${file}: ${n.getText()}`);
          ts.forEachChild(n, visit);
        };
        visit(source);
      }
    expect(found).toEqual([]);
  });
});
