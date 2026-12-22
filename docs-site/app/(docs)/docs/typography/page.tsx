import type { Metadata } from "next";
import Link from "next/link";
import tokens from "neev/tokens.json";
import { Heading, MetricText, Text } from "neev";
import { CodeBlock } from "@/components/code-block";
import { PageHeader, Section } from "@/components/prose";
import { DoDont, SpecTable } from "@/components/spec";

export const metadata: Metadata = { title: "Typography", description: "Neev's type scale: headings, body, metrics and code, and how to use them." };

const shared = (tokens as { shared: Record<string, string> }).shared;
const parts = (key: string) => {
  const m = shared[key].match(/^(\d{3}) ([\d.]+rem)\/([\d.]+rem)/);
  return m ? { weight: m[1], size: `${parseFloat(m[2]) * 16}px`, lh: `${parseFloat(m[3]) * 16}px` } : { weight: "", size: "", lh: "" };
};

const HEADINGS: [string, string][] = [
  ["2xl", "Page titles in marketing and empty screens. One per page."],
  ["xl", "The title of an app page."],
  ["lg", "Big sections, dialog titles in wide dialogs."],
  ["md", "Section titles, dialog and drawer titles."],
  ["sm", "Card titles, groups inside a section."],
  ["xs", "Small groups, table captions."],
  ["2xs", "Labels over lists, like the groups in a sidebar."],
];
const BODY: [string, string, string][] = [
  ["font-body-lg", "lg", "Long reading: articles, help pages, AI answers you read slowly."],
  ["font-body", "md", "Almost everything: forms, tables, menus, messages. The default."],
  ["font-body-sm", "sm", "Secondary details: hints, timestamps, captions, fine print."],
];

export default function Typography() {
  return (
    <article>
      <PageHeader
        title="Typography"
        lede="Neev sets text for people who work in an app all day: 14px body text, tight line heights, and Anek, a warm Indian display face, for titles and big numbers."
      />

      <Section title="Typefaces" id="faces">
        <p>
          Three faces, all bundled with Neev so nothing loads from another site.{" "}
          <strong style={{ fontFamily: "var(--nv-font-display)" }}>Anek</strong>, by Ek Type in Mumbai, carries headings and big numbers and gives the product
          its voice. It draws Latin and Devanagari as one family, so <span lang="hi" style={{ fontFamily: "var(--nv-font-display)" }}>हिंदी</span> sits
          naturally beside English. <strong>Geist</strong> carries body text, labels and small headings.{" "}
          <strong style={{ fontFamily: "var(--nv-font-mono)" }}>Geist Mono</strong> is for code, and only code.
        </p>
        <p>
          The faces are set with <code>--nv-font-display</code>, <code>--nv-font-sans</code> and <code>--nv-font-mono</code>. Change them in your CSS and every component follows.
        </p>
      </Section>

      <Section title="Headings" id="headings">
        <p>
          Use the <Link href="/docs/heading/">Heading</Link> component or the <code>--nv-font-heading-*</code> tokens. The five larger sizes use Anek at semibold; the
          two small ones use Geist, which stays clearer below 16px.
        </p>
        <SpecTable
          label="Heading sizes"
          head={["Size", "Sample", "Size / line height", "Use for"]}
          rows={HEADINGS.map(([s, use]) => {
            const p = parts(`font-heading-${s}`);
            return [
              <code key="k">{s}</code>,
              <Heading key="h" size={s as "md"} as="p" className="f-sample">
                Restock the dabu quilts
              </Heading>,
              `${p.size} / ${p.lh}`,
              use,
            ];
          })}
        />
      </Section>

      <Section title="Body" id="body">
        <SpecTable
          label="Body sizes"
          head={["Token", "Sample", "Size / line height", "Use for"]}
          rows={BODY.map(([key, size, use]) => {
            const p = parts(key);
            return [
              <code key="k">{key}</code>,
              <Text key="t" size={size as "md"} as="p" className="f-sample">
                Your quilt ships on Friday.
              </Text>,
              `${p.size} / ${p.lh}`,
              use,
            ];
          })}
        />
        <p>
          The smallest text is 11px (<code>--nv-text-xs</code>), kept for chart ticks and counters. Never set a paragraph below 12px.
        </p>
      </Section>

      <Section title="Metrics and code" id="metrics">
        <p>
          Big numbers use <Link href="/docs/metric-text/">MetricText</Link>: Anek at semibold, with figures of equal width so a column of numbers lines up. Code uses{" "}
          <code>--nv-font-code</code>, 12px on a 20px line.
        </p>
        <SpecTable
          label="Metric sizes"
          head={["Token", "Sample", "Size / line height"]}
          rows={(["lg", "md", "sm"] as const).map((s) => {
            const p = parts(`font-metric-${s}`);
            return [<code key="k">font-metric-{s}</code>, <MetricText key="m" size={s}>₹4,82,300</MetricText>, `${p.size} / ${p.lh}`];
          })}
        />
      </Section>

      <Section title="Weights" id="weights">
        <SpecTable
          label="Font weights"
          head={["Token", "Weight", "Use for"]}
          rows={[
            [<code key="a">weight-regular</code>, "400", "Body text."],
            [<code key="b">weight-medium</code>, "500", "Buttons, menu items, emphasis inside a line."],
            [<code key="c">weight-semibold</code>, "600", "Headings, big numbers, labels, the current item."],
            [<code key="d">weight-bold</code>, "700", "Rare: strong emphasis inside body text."],
          ]}
        />
      </Section>

      <Section title="Three text levels" id="levels">
        <div className="f-levels">
          <p style={{ color: "var(--nv-ink)", fontWeight: 600 }}>Kabir Mehta asked to change his address</p>
          <p style={{ color: "var(--nv-ink-2)" }}>Order NV-4818 hasn’t shipped yet, so the address can still change.</p>
          <p style={{ color: "var(--nv-ink-3)", fontSize: "var(--nv-text-sm)" }}>Marketplace order, 8 minutes ago</p>
        </div>
        <p>
          Primary <code>--nv-ink</code>, secondary <code>--nv-ink-2</code>, tertiary <code>--nv-ink-3</code>. Use the weight and the level together: a semibold title in ink, a
          regular description in ink-2, small meta in ink-3. Never go lighter than ink-3 for text that people need to read.
        </p>
      </Section>

      <Section title="Using the tokens" id="tokens">
        <CodeBlock
          lang="css"
          title="Composite tokens set size, line height, weight and family at once"
          code={`.order-title {
  font: var(--nv-font-heading-sm);
}
.order-note {
  font: var(--nv-font-body-sm);
  color: var(--nv-ink-2);
}`}
        />
      </Section>

      <Section title="Guidelines" id="guidelines">
        <ul>
          <li>Keep lines of body text under about 75 characters. Wide screens get wider margins, not longer lines.</li>
          <li>Build hierarchy with size and weight first, colour last. Text has three levels: <code>--nv-ink</code> for what people read first, <code>--nv-ink-2</code> for descriptions and help, and <code>--nv-ink-3</code> for times, captions and placeholders. All three pass 4.5:1.</li>
          <li>Write in sentence case everywhere: titles, buttons, tabs, menu items. It is easier to read and to translate.</li>
          <li>Sizes are in rem, so text grows when people raise their browser’s text size. Layouts must survive 200% zoom.</li>
        </ul>
        <DoDont
          doThis={<p>Use one heading size per level, in order: a page title, then sections, then cards.</p>}
          notThis={<p>Don’t pick a heading level for its size. Set the level for the outline, then choose the size you need.</p>}
        />
        <DoDont
          doThis={<p>Use bold or a heading to mark what matters in a block of text.</p>}
          notThis={<p>Don’t write whole sentences in capitals or italics to make them stand out.</p>}
        />
      </Section>
    </article>
  );
}
