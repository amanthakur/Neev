import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/prose";
import { SpecTable } from "@/components/spec";

export const metadata: Metadata = { title: "Accessibility", description: "What Neev does for accessibility, and what is left to you." };

export default function Accessibility() {
  return (
    <article>
      <PageHeader
        title="Accessibility"
        lede="Neev aims for WCAG 2.2 AA in every component. The components handle the hard parts, like focus, keyboard and announcements; your content and structure finish the job."
      />

      <Section title="What Neev handles" id="neev">
        <SpecTable
          label="What Neev handles"
          head={["Area", "How"]}
          rows={[
            ["Keyboard", "Every control works with Tab, Enter, Space, the arrow keys and Escape, following the WAI-ARIA patterns."],
            ["Focus", "A 2px ring with a gap shows on any background. Dialogs and drawers keep focus inside and return it when they close."],
            ["Screen readers", "Roles, names and states are set. Live regions announce toasts, flags and finished AI replies."],
            ["Contrast", "Text 4.5:1, and the edges of fields, checkboxes and switches 3:1, checked by tests in both themes. Secondary buttons and chat boxes have a softer edge, because their text already shows where they are. With increased contrast every edge gets darker."],
            ["High contrast", "With Windows contrast themes, controls keep a border and everything selected uses the person’s own highlight colour."],
            ["Touch", "On touch screens every control answers in an area at least 44px tall, even where it looks smaller. Links inside a sentence, and faces that overlap in a stack, are the exceptions."],
            ["Motion", "Sliding, scaling and looping stop with reduced motion. Motion that starts by itself ends within five seconds, unless it shows that work is going on."],
            ["Right to left", "Set dir=\"rtl\" on the page or on any part of it. Layouts, sliding parts, arrows and arrow keys turn around. Charts, recordings, code and one-time codes keep running left to right."],
            ["Zoom", "Sizes are in rem and layouts reflow at 320px and 200% zoom."],
          ]}
        />
      </Section>

      <Section title="What you handle" id="you">
        <ul>
          <li>Give every page one h1 and keep heading levels in order.</li>
          <li>Put a SkipLink first on pages with a menu, so keyboard users can go straight to the content.</li>
          <li>Give a question with a time limit at least 20 seconds, announce it, and offer a way to stop the clock.</li>
          <li>Label every field, and every icon-only button.</li>
          <li>Write link and button text that makes sense on its own: “Download invoice”, not “Click here”.</li>
          <li>Give images alt text that says what matters in them, or an empty alt when they are decoration.</li>
          <li>Say errors in words next to the field, and say how to fix them.</li>
          <li>Never use colour alone to show a state.</li>
        </ul>
      </Section>

      <Section title="Testing" id="testing">
        <ul>
          <li>Use the page with only a keyboard. Can you reach everything, and always see where you are?</li>
          <li>Zoom to 200% and narrow the window to 320px. Is anything cut off?</li>
          <li>Run an automated check like axe. Neev runs it on every page of these docs in a real browser: in light, in dark and at 320px.</li>
          <li>Try VoiceOver or NVDA on the main tasks. Automated checks find about a third of real problems.</li>
        </ul>
      </Section>
    </article>
  );
}
