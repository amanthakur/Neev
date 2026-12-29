import type { Metadata } from "next";
import Link from "next/link";
import tokens from "@amanthakur/neev/tokens.json";
import { CodeBlock } from "@/components/code-block";
import { PageHeader, Section } from "@/components/prose";
import { DoDont, SpecTable } from "@/components/spec";

export const metadata: Metadata = { title: "Spacing", description: "Neev's spacing scale and when to use each step." };

const shared = (tokens as { shared: Record<string, string> }).shared;
const STEPS: [string, string][] = [
  ["3xs", "Between an icon and a tight counter."],
  ["2xs", "Inside chips and lozenges; between stacked lines of a label."],
  ["xs", "Between an icon and its text in a button."],
  ["s", "Between a label and its field; inside menu items."],
  ["m", "Between related controls; padding of small cards."],
  ["l", "Padding of cards and dialogs; between form fields."],
  ["xl", "Between groups inside a card."],
  ["2xl", "Between cards in a dashboard; page padding on phones."],
  ["3xl", "Between sections of a page."],
  ["4xl", "Page padding on wide screens."],
  ["5xl", "Above a page title; between large page sections."],
  ["6xl", "Empty states and marketing sections."],
  ["7xl", "The largest gaps, between hero areas."],
];

export default function Spacing() {
  return (
    <article>
      <PageHeader
        title="Spacing"
        lede="Space shows what belongs together. Neev uses a 4px grid with 8px as the main step, and named tokens so the same gap means the same thing everywhere."
      />

      <Section title="The scale" id="scale">
        <SpecTable
          label="Spacing scale"
          head={["Token", "Value", "", "Use for"]}
          rows={STEPS.map(([k, use]) => {
            const v = shared[`space-${k}`];
            const px = parseFloat(v) * 16;
            return [
              <code key="k">--nv-space-{k}</code>,
              `${px}px`,
              <span key="b" className="f-bar" style={{ width: `${px}px` }} aria-hidden="true" />,
              use,
            ];
          })}
        />
        <p>
          <code>--nv-space-0</code> removes space. Negative steps, from <code>--nv-space-neg-3xs</code> to <code>--nv-space-neg-3xl</code>, pull content past a
          container’s padding; the <Link href="/docs/bleed/">Bleed</Link> component uses them for you.
        </p>
      </Section>

      <Section title="Three zones" id="zones">
        <ul>
          <li><strong>Inside a component, 2–8px.</strong> Icon to text, label to field, the padding of a lozenge.</li>
          <li><strong>Between parts of a component, 12–24px.</strong> Card padding, fields in a form, the header of a dialog and its body.</li>
          <li><strong>Page layout, 32–80px.</strong> Sections of a page, page margins, empty states.</li>
        </ul>
        <p>Closer things look related. Put less space inside a group than between groups, and the eye reads the structure before the words.</p>
      </Section>

      <Section title="Using it" id="use">
        <p>
          Layout components take step names: <code>{`<Stack gap="l">`}</code>, <code>{`<Box padding="m">`}</code>. In CSS, use the tokens.
        </p>
        <CodeBlock
          lang="css"
          code={`.order-card {
  display: grid;
  gap: var(--nv-space-s);
  padding: var(--nv-space-l);
}`}
        />
      </Section>

      <Section title="Guidelines" id="guidelines">
        <DoDont
          doThis={<p>Use the same step for the same relationship: every field in every form is 16px apart.</p>}
          notThis={<p>Don’t nudge with one-off values like 13px or 7px to make something line up. Fix the alignment instead.</p>}
        />
        <DoDont
          doThis={<p>Use Stack and Inline gaps so space lives between children, not on them.</p>}
          notThis={<p>Don’t add margins to the edges of components; they collide when components are reused.</p>}
        />
      </Section>
    </article>
  );
}
