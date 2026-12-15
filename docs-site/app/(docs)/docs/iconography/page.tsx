import type { Metadata } from "next";
import { CodeBlock } from "@/components/code-block";
import { PageHeader, Section } from "@/components/prose";
import { DoDont, SpecTable } from "@/components/spec";
import { IconGrid } from "./icons";

export const metadata: Metadata = { title: "Iconography", description: "Neev's icon set, sizes and rules." };

export default function Iconography() {
  return (
    <article>
      <PageHeader
        title="Iconography"
        lede="Neev’s icons are drawn on a 24px grid with a 1.5px line and round ends, so they sit well next to Geist. They help people scan; the words still carry the meaning."
      />

      <Section title="The set" id="set">
        <IconGrid />
      </Section>

      <Section title="Sizes" id="sizes">
        <SpecTable
          label="Icon sizes"
          head={["Size", "Use for"]}
          rows={[
            ["12px", "Inside lozenges and small counters."],
            ["16px", "Default: buttons, menu items, fields, tables."],
            ["20px", "Navigation, empty states, standalone icon buttons."],
            ["24px", "Object icons and feature headers."],
          ]}
        />
        <p>Icons take the colour of the text next to them (<code>currentColor</code>), so they follow every state and theme.</p>
        <CodeBlock code={`<Icon name="download" />                     // decorative, next to a word
<Icon name="search" label="Search orders" /> // stands alone, so it needs a name`} />
      </Section>

      <Section title="Guidelines" id="guidelines">
        <ul>
          <li>An icon next to a word is decoration: it is hidden from screen readers. An icon on its own needs a label and, on a button, a tooltip.</li>
          <li>Use one icon for one idea everywhere. Download is always the same arrow.</li>
          <li>Match the icon to the action, not the thing: a pencil means edit, not “document”.</li>
        </ul>
        <DoDont
          doThis={<p>Add a word to an icon unless the icon is universal, like search or close.</p>}
          notThis={<p>Don’t use icons as the only way to tell two actions apart in a menu.</p>}
        />
      </Section>
    </article>
  );
}
