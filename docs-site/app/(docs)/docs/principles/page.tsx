import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/prose";

export const metadata: Metadata = { title: "Principles" };

const PRINCIPLES: [string, string, string][] = [
  ["Show the work", "Interfaces built with Neev say what they are doing. Labels say where a link goes, numbers say what they compare with, and nothing pretends to be live when it is not.", "A stat card names its comparison, “vs November”, not just an arrow."],
  ["One loud thing per screen", "Each screen opens with one number, one question or one answer. Everything around it is smaller and quieter, so people know where to look.", "The overview shows December’s revenue at 58px. The four figures under it are 28px, on the page, without boxes."],
  ["Structure carries meaning", "Space and a thin line keep groups apart. A box means you can pick the thing up, compare it or decide on it.", "Amounts use figures of equal width, so columns line up."],
  ["Motion explains a change", "Things move to show where something came from or went. Frequent motion is short; nothing eases in, so nothing waits to move.", "The tab selection slides to the chosen tab in 300ms. With reduced motion it just moves."],
  ["Same in both modes, at every size", "Every token has a chosen dark value. Every component is checked at 320px, 390px and wide desktop. Touch targets grow on touch screens.", "Controls are 36px with a mouse and 44px on a phone."],
];

const VOICE: [string, string][] = [
  ["Name things by what people do", "“Notifications”, not “webhook config”."],
  ["Buttons say what happens", "“Create order”, not “Submit”. The toast that follows says “Order created”."],
  ["Errors explain and direct", "“Enter the whole email address, like hello@shop.in.” No apologies, never vague."],
  ["Empty screens invite action", "“No products yet. Add your first product to start taking orders.”"],
  ["Sentence case everywhere", "Headings, buttons and labels. No all-caps labels."],
];

export default function Principles() {
  return (
    <article>
      <PageHeader title="Principles" lede="Five decisions every Neev component follows. When two disagree, the first one wins." />
      <ol className="principles">
        {PRINCIPLES.map(([t, body, example], i) => (
          <li key={t}>
            <span className="principles__n" aria-hidden="true">{i + 1}</span>
            <div>
              <h2>{t}</h2>
              <p>{body}</p>
              <p className="principles__example">{example}</p>
            </div>
          </li>
        ))}
      </ol>

      <Section title="Colour" id="colour">
        <ul>
          <li><strong>Purple marks the thing to follow.</strong> The main line in a chart, the step in progress, a checked box, focus.</li>
          <li><strong>Never colour alone.</strong> Selection also changes weight or fill, errors also show text, a stat’s direction is also said in words.</li>
          <li><strong>Dark mode is its own palette.</strong> The purple lightens to #b6a2fa so it keeps 8.4:1 on the dark page.</li>
          <li><strong>More contrast on request.</strong> With prefers-contrast: more, secondary text becomes full ink and hairlines become control lines.</li>
        </ul>
      </Section>

      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>Text has at least 4.5:1 contrast; the borders of fields and checkboxes, focus rings and chart colours at least 3:1. A test checks every pair in both themes.</li>
          <li>Every control works with a keyboard and shows the same purple focus ring.</li>
          <li>Menus, tabs and dialogs follow the WAI-ARIA patterns, and axe checks every component in a real browser, in light, in dark and at 320px.</li>
          <li>Layouts hold from 320px wide. Animation stops with prefers-reduced-motion; the blurred top bar turns solid with prefers-reduced-transparency.</li>
        </ul>
      </Section>

      <Section title="Voice and writing" id="voice">
        <p>Words in an interface are design. Each one has one job: to make the screen easier to use.</p>
        <ul>
          {VOICE.map(([t, d]) => (
            <li key={t}>
              <strong>{t}.</strong> {d}
            </li>
          ))}
        </ul>
      </Section>
    </article>
  );
}
