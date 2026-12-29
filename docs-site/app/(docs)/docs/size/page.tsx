import type { Metadata } from "next";
import { Button, Input, SegmentedControl, Select } from "@amanthakur/neev";
import { PageHeader, Section } from "@/components/prose";
import { DoDont, SpecTable } from "@/components/spec";

export const metadata: Metadata = { title: "Size", description: "One height scale for every control in Neev." };

const SCALE: [string, string, string, string, string, string, string][] = [
  ["xs", "24px", "8px", "4px", "12px", "12px", "Inside dense tables, next to small text, in tags."],
  ["sm", "30px", "12px", "4px", "14px", "13px", "Toolbars, table footers, filters, secondary rows."],
  ["md", "36px", "15px", "8px", "16px", "14.5px", "The default. Forms, page headers, dialogs."],
  ["lg", "44px", "20px", "8px", "16px", "15px", "The main action on a sparse page, sign in, empty states."],
  ["xl", "52px", "24px", "8px", "20px", "17px", "Landing pages and the first screen of onboarding."],
];

export default function Size() {
  return (
    <article>
      <PageHeader
        title="Size"
        lede="Every control takes its height from one scale of five steps. A small button, a small field and a small select are the same height, so they line up in a row without any extra CSS."
      />

      <Section title="The scale" id="scale">
        <SpecTable
          label="Control sizes"
          head={["Size", "Height", "Padding", "Gap", "Icon", "Text", "Use for"]}
          rows={SCALE.map(([k, ...rest]) => [<code key="k">{k}</code>, ...rest])}
        />
        <p>
          Each step is a set of tokens: <code>--nv-control-h-sm</code>, <code>--nv-control-px-sm</code>, <code>--nv-control-gap-sm</code>,{" "}
          <code>--nv-control-icon-sm</code> and <code>--nv-control-text-sm</code>. The medium step has no suffix: <code>--nv-control-h</code>.
        </p>
        <div className="f-sizes">
          {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
            <div key={size} className="f-sizes__row">
              <code>{size}</code>
              <Input size={size} icon="search" placeholder="Search orders" aria-label={`Search orders, ${size}`} />
              <Select size={size} aria-label={`Status, ${size}`} defaultValue="all">
                <option value="all">All</option>
                <option value="paid">Paid</option>
              </Select>
              <Button size={size}>Filter</Button>
              <Button size={size} variant="primary">
                Export
              </Button>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Touch screens" id="touch">
        <p>
          On a touch screen every step from xs to lg grows to 44px, the smallest target a finger can hit reliably, and xl stays at 52px. This happens in CSS
          through <code>(pointer: coarse)</code>, so you never write a second layout for phones. Text in fields grows to 16px there too, so phones don’t zoom
          into a field when it gets focus.
        </p>
      </Section>

      <Section title="Sizing a group" id="groups">
        <p>
          A ButtonGroup, SegmentedControl or ActionBar with a size passes it to everything inside. Leave the size off the buttons and they follow the group.
        </p>
        <div className="f-sizes__row">
          <SegmentedControl size="sm" label="View" options={[{ value: "list", label: "List" }, { value: "board", label: "Board" }, { value: "table", label: "Table" }]} />
          <Button size="sm" icon="filter">Filter</Button>
        </div>
      </Section>

      <Section title="Guidelines" id="guidelines">
        <DoDont
          doThis={<p>Use one size per row. A toolbar of small buttons gets a small select and a small search field.</p>}
          notThis={<p>Don’t mix a medium field with a small button in the same row; the edges won’t line up.</p>}
        />
        <DoDont
          doThis={<p>Make the main action bigger by giving it the primary look, not a bigger size.</p>}
          notThis={<p>Don’t use xl inside an app. It belongs on landing pages and first-run screens.</p>}
        />
      </Section>
    </article>
  );
}
