import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import { PageHeader, Section } from "@/components/prose";
import { DoDont } from "@/components/spec";
import { PaletteExplorer } from "@/components/palette";

export const metadata: Metadata = { title: "Colour", description: "How Neev uses colour: neutral surfaces, one accent, status tones, and a palette of 546 colours, A to Z and by the colour wheel." };

const TONES: [string, string, string, string][] = [
  ["Accent", "accent", "accent-soft", "What you can act on, and what is selected, focused or new."],
  ["Information", "info", "info-soft", "Tips, updates, things in progress."],
  ["Success", "success", "success-soft", "Done, paid, a good change."],
  ["Warning", "warning", "warning-soft", "Needs a look soon; may cause a problem."],
  ["Danger", "danger", "danger-soft", "Errors, and actions that destroy or can’t be undone."],
  ["Neutral", "ink-2", "surface-2", "Default states and anything without a meaning."],
];

const BRAND = `:root,
.light,
.dark {
  --nv-accent: light-dark(#0f766e, #5eead4);
}`;

export default function Colour() {
  return (
    <article>
      <PageHeader
        title="Colour"
        lede="Neev is mostly neutral. Colour is saved for meaning, so when something is purple, red or green, people know to look."
      />

      <Section title="Roles" id="roles">
        <ul>
          <li><strong>Neutrals</strong> make the page: the background, surfaces, text and lines. The page is white and the lines are thin. Most of any screen is neutral.</li>
          <li><strong>Accent purple</strong> marks the one thing to follow: the main line in a chart, the step an agent is on, a checked box, the focus ring.</li>
          <li><strong>Black fill</strong> is for the one primary button in an area, so it stands out without competing with the accent.</li>
          <li><strong>Status tones</strong> say how something went. Each has a strong colour for text and icons and a soft one for backgrounds.</li>
          <li><strong>AI has no colour of its own.</strong> It uses the same neutrals and accent as everything else. See <Link href="/docs/ai/">Designing for AI</Link>.</li>
        </ul>
      </Section>

      <Section title="Status tones" id="tones">
        <div className="f-tones">
          {TONES.map(([name, strong, soft, use]) => (
            <div key={name} className="f-tone" style={{ background: `var(--nv-${soft})`, color: `var(--nv-${strong})` }}>
              <strong>{name}</strong>
              <span style={{ color: "var(--nv-ink)" }}>{use}</span>
              <code>
                --nv-{strong} / --nv-{soft}
              </code>
            </div>
          ))}
        </div>
        <p>
          Each tone also has an <code>-ink</code> token for text on the strong colour, used by bold lozenges and banners. Every value and contrast ratio is on
          the <Link href="/docs/tokens/">Tokens</Link> page.
        </p>
      </Section>

      <Section title="Your own brand colour" id="brand">
        <p>
          The accent is the one brand colour. Set it once, with a value for light and one for dark, and links, checked boxes, focus rings, selections, the soft
          fill behind them and the first chart colour all follow. The primary button stays the black fill; set <code>--nv-fill</code> if yours should be coloured.
        </p>
        <CodeBlock lang="css" code={BRAND} title="globals.css" />
        <p>
          Check two things: the accent needs 4.5:1 against white and, for its dark value, against <code>#151518</code>. A 700 shade from the palette below
          passes on white and a 300 shade in the dark.
        </p>
      </Section>

      <Section title="Palette" id="palette">
        <p>
          Every colour in Neev comes from this palette: 27 families from Amber to Yellow, each with 21 shades from 25 (lightest) to 975 (darkest), 567
          colours in all. The shades are made in OKLCH, so each step looks evenly lighter or darker, and a 600 in one family is about as strong as a 600
          in any other. The 11 main shades are every hundred plus 50 and 950; the in-between shades are for fine steps like hover and pressed states.
        </p>
        <p>
          Switch the order to <strong>Colour wheel</strong> to see the families as primary colours (red, yellow, blue), secondary colours mixed from them
          (orange, green, violet) and the six tertiary colours between those.
        </p>
        <p>
          Click a swatch to copy it. The text on each swatch is white or black, whichever is easier to read, and a dot marks the shades Neev’s own
          tokens use.
        </p>
        <PaletteExplorer />
        <h3>When to use the palette</h3>
        <ul>
          <li>For interface parts, use the meaning tokens above, like <code>--nv-accent</code> or <code>--nv-danger</code>. They change with the theme; palette colours don’t.</li>
          <li>Use the palette for things that need many distinct colours: tags, avatars, calendar categories, illustrations, and charts with more than five series.</li>
          <li>For text on a palette colour: every 700 and darker carries white text at 4.5:1, and so does 600 in all but amber, chartreuse, emerald, green, lime and yellow. Every 450 and lighter carries black text. The details under the grid show the exact ratio.</li>
          <li>For a tag or label, pair a 100 background with 700 or 800 text from the same family. Every family passes 4.5:1 that way.</li>
        </ul>
        <DoDont
          doThis={<p>Use <code>var(--nv-teal-100)</code> and <code>var(--nv-teal-800)</code> together for a “Design” tag, so the family stays the same.</p>}
          notThis={<p>Don’t use <code>--nv-red-600</code> for a button that deletes. Use <code>--nv-danger</code>, which knows about dark mode and contrast.</p>}
        />
      </Section>

      <Section title="Light and dark" id="themes">
        <p>
          Both themes are chosen, not inverted. Dark surfaces get lighter as they rise, and tones get lighter so they keep their contrast. Use tokens, never hex
          values, and both themes work with no extra code.
        </p>
      </Section>

      <Section title="Accessibility" id="contrast">
        <ul>
          <li>Text meets 4.5:1 against its background in both themes; large text and icons meet 3:1. Neev’s tests check every pair.</li>
          <li>Colour never carries meaning alone. A status has a word or an icon; a chart has labels or patterns.</li>
          <li>When people turn on increased contrast, lines and secondary text get darker.</li>
        </ul>
      </Section>

      <Section title="Guidelines" id="guidelines">
        <DoDont
          doThis={<p>Use red only for errors and destructive actions, so it keeps its warning.</p>}
          notThis={<p>Don’t use status colours for decoration or to tell categories apart. Use the chart colours for categories.</p>}
        />
        <DoDont
          doThis={<p>Put a tone’s strong colour on its soft background, as tokens pair them.</p>}
          notThis={<p>Don’t put accent text on a tone background; the pair hasn’t been checked for contrast.</p>}
        />
      </Section>
    </article>
  );
}
