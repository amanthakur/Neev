import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/prose";
import { DoDont, SpecTable } from "@/components/spec";

export const metadata: Metadata = { title: "Radius and border", description: "Corner radius and border widths in Neev." };

const RADII: [string, string, string][] = [
  ["xs", "4px", "Checkboxes, keyboard keys."],
  ["sm", "6px", "Lozenges, tags, menu items, tooltips, segments."],
  ["md", "8px", "Buttons, fields and every other control."],
  ["menu", "12px", "Menus, popups and pickers."],
  ["lg", "16px", "Cards and panels."],
  ["xl", "20px", "Dialogs, drawers, page sections."],
  ["2xl", "24px", "Large images and media."],
  ["pill", "999px", "Badges, counters, avatars, chips, switches."],
  ["tile", "25%", "Tiles and object icons: grows with their size."],
];

export default function Radius() {
  return (
    <article>
      <PageHeader
        title="Radius and border"
        lede="Controls have 8px corners and the cards that hold them have 16px, so the curves run side by side. Radius grows with the size of the thing, so a small chip and a large dialog look like the same family."
      />

      <Section title="Radius" id="radius">
        <SpecTable
          label="Radius"
          head={["Token", "Value", "", "Use for"]}
          rows={RADII.map(([k, v, use]) => [
            <code key="k">--nv-radius-{k}</code>,
            v,
            <span key="s" className="f-radius" style={{ borderRadius: `var(--nv-radius-${k})` }} aria-hidden="true" />,
            use,
          ])}
        />
        <p>
          When one rounded thing sits inside another, the inner radius is the outer radius minus the gap between them. A 12px menu with 6px padding holds a
          6px item, and the curves stay parallel.
        </p>
      </Section>

      <Section title="Border" id="border">
        <SpecTable
          label="Border widths"
          head={["Token", "Value", "Use for"]}
          rows={[
            [<code key="a">--nv-border-thin</code>, "1px", "Lines between rows and the borders of fields. Cards have none: their shadow draws the edge."],
            [<code key="b">--nv-border-thick</code>, "2px", "Selected cards, the current tab, focus rings."],
          ]}
        />
        <p>
          Borders use <code>--nv-line</code> for dividers and <code>--nv-control-line</code> for the edges of controls, which must reach 3:1 against the page.
          The focus ring is <code>--nv-focus-ring</code>: a 2px accent ring with a gap, so it shows on any background.
        </p>
      </Section>

      <Section title="Guidelines" id="guidelines">
        <DoDont
          doThis={<p>Choose the radius by the size of the thing, using the table above.</p>}
          notThis={<p>Don’t mix square and round corners on the same kind of element.</p>}
        />
      </Section>
    </article>
  );
}
