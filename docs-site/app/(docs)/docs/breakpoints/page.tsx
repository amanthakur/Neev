import type { Metadata } from "next";
import Link from "next/link";
import { Grid, GridItem } from "@amanthakur/neev";
import { CodeBlock } from "@/components/code-block";
import { PageHeader, Section } from "@/components/prose";
import { DoDont, SpecTable } from "@/components/spec";

export const metadata: Metadata = { title: "Grid and breakpoints", description: "Neev's 12-column grid and the screen sizes it adapts to." };

export default function GridPage() {
  return (
    <article>
      <PageHeader
        title="Grid and breakpoints"
        lede="Layouts in Neev sit on a 12-column grid that changes at four screen widths. Content reflows; it never needs sideways scrolling, down to 320px."
      />

      <Section title="Breakpoints" id="breakpoints">
        <SpecTable
          label="Breakpoints"
          head={["Name", "From", "Typical screen", "Page padding"]}
          rows={[
            [<code key="a">base</code>, "0px", "Phones", "16px"],
            [<code key="b">sm</code>, "640px", "Large phones, small tablets", "24px"],
            [<code key="c">md</code>, "900px", "Tablets, small laptops; the sidebar appears", "32px"],
            [<code key="d">lg</code>, "1200px", "Laptops", "40px"],
            [<code key="e">xl</code>, "1440px", "Desktops", "40px, content capped"],
          ]}
        />
        <p>
          Each name starts a range: <code>md</code> means 900px and wider. Use them in JavaScript with <code>breakpoints</code>, <code>useBreakpoint()</code> and{" "}
          <code>useMediaQuery()</code>, or in markup with <Link href="/docs/responsive/">Show and Hide</Link>. Inside its own styles Neev also uses 480px, where a few controls stack on the
          smallest phones. It has no name, because pages shouldn’t need it.
        </p>
      </Section>

      <Section title="Columns" id="columns">
        <p>The grid has 12 columns, which split into halves, thirds, quarters and sixths. Gaps follow the spacing scale: 16px on phones, 24px from md up.</p>
        <Grid columns={12} gap="s" className="f-grid-demo" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i}>{i + 1}</span>
          ))}
          <GridItem span={6}>6</GridItem>
          <GridItem span={6}>6</GridItem>
          <GridItem span={4}>4</GridItem>
          <GridItem span={4}>4</GridItem>
          <GridItem span={4}>4</GridItem>
          <GridItem span={{ base: 12, md: 8 }}>12 → 8 from md</GridItem>
          <GridItem span={{ base: 12, md: 4 }}>12 → 4 from md</GridItem>
        </Grid>
        <CodeBlock
          code={`<Grid columns={{ base: 1, sm: 2, lg: 4 }} gap="2xl">
  <StatCard … />
  <StatCard … />
  <StatCard … />
  <StatCard … />
</Grid>`}
        />
      </Section>

      <Section title="Page widths" id="widths">
        <ul>
          <li><strong>Fluid</strong> for dashboards and tables, which use every pixel.</li>
          <li><strong>Wide, 1200px</strong> for settings and forms with a side panel.</li>
          <li><strong>Narrow, 720px</strong> for reading and single forms, which keeps lines short.</li>
        </ul>
      </Section>

      <Section title="Guidelines" id="guidelines">
        <DoDont
          doThis={<p>Design for the narrowest screen first, then add columns as space allows.</p>}
          notThis={<p>Don’t hide features on small screens. Move them into a menu or a drawer instead.</p>}
        />
      </Section>
    </article>
  );
}
