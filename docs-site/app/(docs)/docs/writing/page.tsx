import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/prose";
import { DoDont, SpecTable } from "@/components/spec";

export const metadata: Metadata = { title: "Writing", description: "How to write interface text in a Neev product." };

export default function Writing() {
  return (
    <article>
      <PageHeader
        title="Writing"
        lede="Words are the most used part of any interface. Write them plainly, from the reader’s side, so people know what happened and what to do next."
      />

      <Section title="Voice" id="voice">
        <ul>
          <li><strong>Plain.</strong> Short words, short sentences. Say “use”, not “utilise”.</li>
          <li><strong>Direct.</strong> Lead with what people need. “Your order ships on Friday”, not “We wanted to let you know that…”.</li>
          <li><strong>Calm.</strong> No exclamation marks in errors, no blame, no jokes when something went wrong.</li>
          <li><strong>From their side.</strong> Name things the way people know them, not the way the system stores them.</li>
        </ul>
      </Section>

      <Section title="Patterns" id="patterns">
        <SpecTable
          label="Writing patterns"
          head={["Where", "Write", "Not"]}
          rows={[
            ["Buttons", "A verb and its object: “Save order”, “Send invoice”.", "“OK”, “Submit”, “Yes”."],
            ["Results", "The same verb, done: “Order saved”.", "“Success!”"],
            ["Errors", "What happened and how to fix it: “Enter a date after today”.", "“Invalid input”, “Oops! Something went wrong”."],
            ["Empty states", "What goes here and how to add it: “No orders yet. New orders appear here.”", "“Nothing to see here”."],
            ["Confirmations", "Name the thing and the result: “Delete 3 orders? You can’t undo this.”", "“Are you sure?”"],
            ["Loading", "What is happening: “Loading orders”.", "“Please wait…”"],
          ].map(([a, b, c]) => [a, b, c])}
        />
      </Section>

      <Section title="Style" id="style">
        <ul>
          <li>Sentence case for everything, including titles and buttons.</li>
          <li>Numbers as figures: “3 orders”, not “three orders”. Use the reader’s number and date format.</li>
          <li>Address people as “you”. Use “we” only for the company, and sparingly.</li>
          <li>No full stop at the end of labels, buttons or titles; use them in sentences and descriptions.</li>
        </ul>
        <DoDont
          doThis={<p>“Delete order #1042? The customer won’t be told.”</p>}
          notThis={<p>“Warning! This action is irreversible. Are you sure you want to proceed?”</p>}
        />
      </Section>
    </article>
  );
}
