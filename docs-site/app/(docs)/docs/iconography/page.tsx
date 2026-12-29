import type { Metadata } from "next";
import { CodeBlock } from "@/components/code-block";
import { PageHeader, Section } from "@/components/prose";
import { DoDont, SpecTable } from "@/components/spec";
import { IconBrowser } from "./icons";

export const metadata: Metadata = { title: "Iconography", description: "Neev's icon set, sizes and rules." };

export default function Iconography() {
  return (
    <article>
      <PageHeader
        title="Iconography"
        lede="Neev’s icons are drawn on a 24px grid with a 1.5px line and round ends, so they sit well next to Geist. They help people scan; the words still carry the meaning."
      />

      <Section title="The set" id="set">
        <IconBrowser />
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
        <CodeBlock code={`import { Icon } from "@amanthakur/neev";

<Icon name="download" />                     // decorative, next to a word
<Icon name="search" label="Search orders" /> // stands alone, so it needs a name`} />
      </Section>

      <Section title="Two ways in" id="use">
        <p>The 105 everyday icons go by name, because Neev’s own components use them. The other 400 are imported one by one, so an app ships only the ones it uses. Every <code>icon</code> prop takes either kind.</p>
        <CodeBlock code={`import { Button, Icon } from "@amanthakur/neev";
import { rocket, truck } from "@amanthakur/neev/icons";

<Icon name="search" />               // everyday: a name
<Icon name={rocket} />               // the rest: an import
<Button icon={truck}>Track order</Button>`} />
        <p>To show the whole set, as in an icon picker, import <code>iconGroups</code> from <code>@amanthakur/neev/icons</code>. That one brings in every icon.</p>
        <p>
          <a href="/Neev/icons/neev-icons.zip" download>Download all 505 icons as SVG files</a> for Figma or any other tool.
        </p>
      </Section>

      <Section title="Guidelines" id="guidelines">
        <ul>
          <li>An icon next to a word is decoration: it is hidden from screen readers. An icon on its own needs a label and, on a button, a tooltip.</li>
          <li>Use one icon for one idea everywhere. Download is always the same arrow.</li>
          <li>With 505 icons there is often more than one that fits. Pick the plainest, and check it at 16px.</li>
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
