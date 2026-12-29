import type { Metadata } from "next";
import Link from "next/link";
import { Button, NEEV_CHARACTERS, NeevCharacter, NeevIcon, NeevMark, NeevWordmark } from "@amanthakur/neev";
import { CodeBlock } from "@/components/code-block";
import { Film } from "@/components/film";
import { PageHeader, Section } from "@/components/prose";
import { DoDont, SpecTable } from "@/components/spec";

export const metadata: Metadata = { title: "Brand", description: "Neev’s logo, app icon, wordmark, characters and film: how to use them, and files to download." };

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const FILES: [string, string, string][] = [
  ["neev-app-icon", "App icon", "On its black tile"],
  ["neev-mark-black", "Mark, black", "For light pages"],
  ["neev-mark-white", "Mark, white", "For dark pages"],
  ["neev-wordmark-black", "Wordmark, black", "For light pages"],
  ["neev-wordmark-white", "Wordmark, white", "For dark pages"],
  ["neev-favicon", "Small icon", "16 to 43 pixels"],
];
const PEOPLE: Record<(typeof NEEV_CHARACTERS)[number], [string, string]> = {
  round: ["Round", "Neev itself: the assistant, and voice."],
  pointed: ["Pointed", "Nothing here yet, or nothing found."],
  cusped: ["Cusped", "All done, and good news."],
  stepped: ["Stepped", "Lost pages and dead ends."],
};
const COLOURS: [string, string, string][] = [
  ["Ink", "#121214", "The arch, the tile and the name"],
  ["Door", "#b6a2fa", "The door, and only the door"],
  ["Orange", "#ee802f", "Pointed"],
  ["Pink", "#e54167", "Cusped"],
  ["Teal", "#00837e", "Stepped"],
];

export default function Brand() {
  return (
    <article>
      <PageHeader title="Brand" lede="Neev means foundation. Its logo is an arch you can walk through: the two letters e are the eyes, and the door is the mouth." />

      <Section title="The logo" id="logo">
        <div className="brand-hero">
          <NeevMark size={148} label="Neev’s mark: a black arch with two letters e for eyes and a purple door" />
          <NeevWordmark size={72} />
        </div>
        <SpecTable
          label="Which logo to use"
          head={["Part", "Use it for", "Smallest"]}
          rows={[
            [<code key="a">NeevIcon</code>, "App icons, sidebars, browser tabs. It keeps its black tile in both themes.", "16px"],
            [<code key="b">NeevWordmark</code>, "Beside the icon in a header, or alone where the name is the message.", "12px tall"],
            [<code key="c">NeevMark</code>, "A moment with room around it, like a sign-in page.", "40px tall"],
          ]}
        />
      </Section>

      <Section title="Small sizes" id="small">
        <p>
          Below 44 pixels the letters in the eyes would blur, so <code>NeevIcon</code> changes them to dots by itself.
        </p>
        <div className="brand-row">
          {[112, 64, 44, 32, 24, 16].map((s) => (
            <figure key={s}>
              <NeevIcon size={s} />
              <figcaption>{s}px</figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section title="Space around it" id="space">
        <p>Keep the width of the door clear on every side. Nothing else goes inside that space.</p>
        <div className="brand-space">
          <span>
            <NeevMark size={132} />
          </span>
        </div>
      </Section>

      <Section title="On light and dark" id="themes">
        <div className="brand-themes">
          <div data-theme="light">
            <NeevMark size={88} />
            <NeevWordmark size={26} />
          </div>
          <div data-theme="dark">
            <NeevMark size={88} />
            <NeevWordmark size={26} />
          </div>
        </div>
        <CodeBlock code={`import { NeevIcon, NeevWordmark } from "@amanthakur/neev";\n\n<a href="/" aria-label="Neev, home">\n  <NeevIcon size={28} />\n  <NeevWordmark size={14} />\n</a>`} />
      </Section>

      <Section title="Characters" id="characters">
        <p>
          Four arches, four jobs. Use one where a page needs a face, and only one on a page. In the product they are{" "}
          <Link href="/docs/neev-character/">NeevCharacter</Link>, and they look around, smile and talk.
        </p>
        <ul className="brand-people">
          {NEEV_CHARACTERS.map((k) => (
            <li key={k} data-kind={k}>
              <NeevCharacter kind={k} look="pointer" size={128} label={PEOPLE[k][0]} />
              <strong>{PEOPLE[k][0]}</strong>
              <span>{PEOPLE[k][1]}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Colours" id="colours">
        <ul className="brand-colours">
          {COLOURS.map(([name, hex, use]) => (
            <li key={hex}>
              <span style={{ background: hex }} />
              <strong>{name}</strong>
              <code>{hex}</code>
              <span>{use}</span>
            </li>
          ))}
        </ul>
        <p>These colours belong to the logo and the characters. Buttons, links and charts use the theme’s own colours.</p>
      </Section>

      <Section title="The film" id="film">
        <p>Neev opens its door, and there is another arch inside. It has music, so it never plays by itself.</p>
        <Film />
        <p>
          <a href={`${BASE}/brand/neev-doorway-film.mp4`} download>
            Download the film (MP4, 3.6 MB)
          </a>
        </p>
      </Section>

      <Section title="Guidelines" id="guidelines">
        <DoDont doThis={<p>Show the logo once, in the header. People know which app they are in.</p>} notThis={<p>Don’t repeat it on every card, or put it behind text.</p>} />
        <DoDont doThis={<p>Keep the door purple and the arch black or white.</p>} notThis={<p>Don’t recolour, stretch, tilt, outline or add a shadow to the logo.</p>} />
        <DoDont doThis={<p>Give a character a job: an empty page, a finished step, an agent that is talking.</p>} notThis={<p>Don’t use one beside a serious error or a payment. It would look like a joke.</p>} />
      </Section>

      <Section title="Downloads" id="downloads">
        <div className="brand-zip">
          <Button href={`${BASE}/brand/neev-brand.zip`} variant="primary" icon="download" download>
            Download everything
          </Button>
          <span>Every file below in SVG and PNG, 200 KB</span>
        </div>
        <ul className="brand-files">
          {[...FILES, ...NEEV_CHARACTERS.map((k): [string, string, string] => [`neev-character-${k}`, `Character, ${k}`, PEOPLE[k][1]])].map(([file, name, note]) => (
            <li key={file} data-dark={file.endsWith("white") || undefined}>
              <span className="brand-files__art">
                <img src={`${BASE}/brand/${file}.svg`} alt="" loading="lazy" />
              </span>
              <span>
                <strong>{name}</strong>
                <span>{note}</span>
              </span>
              <a href={`${BASE}/brand/${file}.svg`} download aria-label={`${name}, SVG`}>
                SVG
              </a>
              <a href={`${BASE}/brand/${file}.png`} download aria-label={`${name}, PNG`}>
                PNG
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </article>
  );
}
