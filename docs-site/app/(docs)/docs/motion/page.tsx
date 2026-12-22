import type { Metadata } from "next";
import { CodeBlock } from "@/components/code-block";
import { PageHeader, Section } from "@/components/prose";
import { DoDont, SpecTable } from "@/components/spec";
import { MotionDemo } from "./demo";
import { MotionLab } from "./lab";
import { PressDemo } from "./press-demo";

export const metadata: Metadata = { title: "Motion", description: "Durations, easing curves and when Neev moves things." };

export default function Motion() {
  return (
    <article>
      <PageHeader
        title="Motion"
        lede="Motion in Neev answers what a person did: a menu opens from its button, a drawer slides in from its edge. A button sinks under your finger and springs back. It is quick, it never blocks, and it stops when people ask for less."
      />

      <Section title="Press" id="press">
        <p>
          Everything you can press answers. It sinks in 70ms, then springs back. Small things sink more and big things less, so each one moves its edges by about
          the same few pixels. Even a quick tap shows. Try these.
        </p>
        <PressDemo />
        <p>
          The press is built into every component. <code>ThemeProvider</code> adds the part that needs JavaScript: quick taps and icons that act. If your app
          doesn’t use one, put <code>{"<PressMotion />"}</code> in your layout. The action always runs at once; nothing waits for the motion.
        </p>
      </Section>

      <Section title="Springs" id="springs">
        <p>
          Springs go a little past the end and settle back. Pair them with <code>--nv-dur-spring</code> (480ms). The bounce comes from the way back, so sinking
          uses <code>--nv-dur-press</code> (70ms) with no spring.
        </p>
        <SpecTable
          label="Springs"
          head={["Token", "Feel", "Use for"]}
          rows={[
            [<code key="a">--nv-spring</code>, "A clear, short bounce", "Buttons, switches and menus."],
            [<code key="b">--nv-spring-strong</code>, "More bounce", "Small icons and rating stars."],
            [<code key="c">--nv-spring-soft</code>, "Almost none", "Dialogs, messages, numbers, and the mark that slides behind a chosen tab."],
          ]}
        />
      </Section>

      <Section title="Curves" id="curves">
        <MotionDemo />
        <SpecTable
          label="Easing curves"
          head={["Token", "Feel", "Use for"]}
          rows={[
            [<code key="a">--nv-ease</code>, "Fast start, long soft stop", "Most changes: hover, press, colour, size."],
            [<code key="b">--nv-ease-arrive</code>, "Quick pop that settles", "Things that appear: menus, popups, flags, dialogs."],
            [<code key="c">--nv-ease-travel</code>, "Speeds up, then slows", "Things that move across the screen: drawers, reordering."],
            [<code key="d">--nv-ease-exit</code>, "Starts slow, leaves fast", "Things that go away."],
          ]}
        />
      </Section>

      <Section title="Durations" id="durations">
        <SpecTable
          label="Durations"
          head={["Token", "Value", "Use for"]}
          rows={[
            [<code key="a">--nv-dur-instant</code>, "50ms", "Hover backgrounds. Anything slower feels laggy under a mouse."],
            [<code key="b">--nv-dur-fast</code>, "150ms", "Colour changes, checkboxes, tooltips."],
            [<code key="c">--nv-dur</code>, "250ms", "Popups, dialogs, tabs, cards that expand."],
            [<code key="d">--nv-dur-slow</code>, "400ms", "Drawers, big panels, moving between pages."],
            [<code key="e">--nv-dur-exit</code>, "120ms", "Anything leaving. Exits are shorter than entrances."],
          ]}
        />
        <p>Bigger things move a little slower than small ones, because they travel further. Nothing in an app should take longer than half a second.</p>
      </Section>

      <Section title="Semantic tokens" id="semantic">
        <p>Each pairs a duration with its curve, ready for a transition.</p>
        <SpecTable
          label="Semantic motion"
          head={["Token", "Is"]}
          rows={[
            ["motion-hover", "50ms, standard"],
            ["motion-press", "70ms, ease-out"],
            ["motion-enter", "250ms, arrive"],
            ["motion-exit", "120ms, exit"],
            ["motion-move", "400ms, travel"],
          ].map(([k, v]) => [<code key="k">--nv-{k}</code>, v])}
        />
        <CodeBlock
          lang="css"
          code={`.order-row {
  transition: background-color var(--nv-motion-hover);
}
.order-panel[data-open] {
  animation: slide-in var(--nv-motion-enter);
}`}
        />
      </Section>

      <Section title="Motion lab" id="lab">
        <p>
          Six live examples, each teaching one rule by letting you feel it. They use Neev’s own tokens and the <code>useSpring</code>, <code>flip</code> and{" "}
          <code>Sheet</code> pieces, so everything here can go straight into a product. Nothing moves until you touch it.
        </p>
        <MotionLab />
      </Section>

      <Section title="Reduced motion" id="reduced">
        <p>
          When someone turns on reduced motion, Neev keeps fades and colour changes but stops anything that slides, scales, spins or loops. A pressed button dims instead of sinking. Do the same in your
          own CSS with <code>@media (prefers-reduced-motion: reduce)</code>, or the <code>useReducedMotion</code> hook in JavaScript.
        </p>
      </Section>

      <Section title="Guidelines" id="guidelines">
        <DoDont
          doThis={<p>Start motion from where the action happened: a popup grows from its button.</p>}
          notThis={<p>Don’t animate things nobody touched. Motion that plays on its own pulls attention from the work.</p>}
        />
        <DoDont
          doThis={<p>Let people act while something animates. A closing dialog doesn’t block the page.</p>}
          notThis={<p>Don’t animate things people do hundreds of times a day, like typing or switching rows with the keyboard.</p>}
        />
      </Section>
    </article>
  );
}
