import type { Metadata } from "next";
import Link from "next/link";
import { AiLabel, AiMark, AiRules, WorkMark } from "@amanthakur/neev";
import { CodeBlock } from "@/components/code-block";
import { PageHeader, Section } from "@/components/prose";
import { DoDont, SpecTable } from "@/components/spec";
import { pageBySlug } from "@/lib/content";

export const metadata: Metadata = {
  title: "Designing for AI",
  description: "Eight rules for AI features in Neev products, the components for each, and how AI looks, moves and speaks.",
};

const RULES: { title: string; body: string; how: string[]; slugs: string[] }[] = [
  {
    title: "Say it is AI",
    body: "People trust what they can place. Mark what AI wrote, changed or suggested, at the point where they see it.",
    how: ["An AI label beside anything AI wrote or edited.", "The assistant’s mark where a conversation starts, not beside every sentence.", "One line under the message box that answers can be wrong."],
    slugs: ["ai-indicators", "ai-button"],
  },
  {
    title: "Set expectations before the first question",
    body: "A blank box asks people to guess. Show what the AI does well and what it can’t do, so the first try works.",
    how: ["What is already waiting for them, then a few suggested questions.", "A short list of limits: what it can’t see or change.", "Skill tags for the tools it can use."],
    slugs: ["needs-you", "prompt-suggestions"],
  },
  {
    title: "Show the work",
    body: "Waiting is easier when you can see progress. Say exactly what the AI is doing, then show how it got the answer.",
    how: ["A specific status line: “Reading 3 invoices”, never “Thinking…”.", "Agent steps for each tool call, and reasoning folded away.", "Text that arrives in place, with room held open for the rest."],
    slugs: ["work-indicator", "writing-in-place"],
  },
  {
    title: "Point to the source",
    body: "An answer people can check is an answer they can use. Link each claim to where it came from, and highlight the words.",
    how: ["Numbered citations in the text.", "A source list with the supporting quote marked.", "No source? Say so, and lower the confidence."],
    slugs: ["sources", "markdown"],
  },
  {
    title: "Be honest about doubt",
    body: "AI is sometimes wrong. Design for that day: say how sure it is when it matters, and how to check.",
    how: ["How sure it is in plain words, with the reason.", "An action to check the source when confidence is low.", "Errors that say what failed and offer Try again."],
    slugs: ["confidence"],
  },
  {
    title: "Ask before acting",
    body: "Reading is safe; changing things is not. Anything that sends, pays, deletes or publishes waits for a person’s yes.",
    how: ["An approval card that shows what, to whom and how much.", "A clear warning when it can’t be undone.", "The result said afterwards, with Undo when possible."],
    slugs: ["approval-card"],
  },
  {
    title: "Keep people in charge",
    body: "People must be able to stop it, change their minds and fix its work, at any point.",
    how: ["Stop while it streams; Escape works too.", "Edit a question and get a new answer; retry any reply.", "Suggestions that change nothing until accepted."],
    slugs: ["change-review", "ai-suggestion"],
  },
  {
    title: "Learn in the open",
    body: "Feedback only helps if people see it land. Make it quick to give and say when it was heard.",
    how: ["Thumbs up and down on each reply, with a short thank-you.", "Corrections used in the same conversation.", "Say what is stored, and let people clear their history."],
    slugs: ["chat-thread", "assistant-chat"],
  },
];

const WRITING: [string, string, string][] = [
  ["Say what it is doing", "“Reading 3 invoices”", "“Thinking…” or “Working on it”"],
  ["Name the action on the button", "“Send emails”", "“Confirm” or “OK”"],
  ["State limits plainly", "“Can’t see payments”", "“As an AI, I am unable to…”"],
  ["Admit doubt with a reason", "“Not sure: only one source says this”", "A confident tone with no source"],
  ["Thank, then act on feedback", "“Thanks for the feedback”", "“I’m so sorry for the confusion!”"],
  ["Talk about results, not models", "“Summarise order notes”", "“Use our AI model”"],
];

const title = (slug: string) => pageBySlug(slug)?.title ?? slug;

export default function DesigningForAi() {
  return (
    <article>
      <PageHeader
        title="Designing for AI"
        lede="Neev is made for products where AI does real work next to people. These rules keep people informed and in charge, and each one has components that follow it."
      />

      <Section title="The rules at a glance" id="glance">
        <p>The panels below are a component, AiRules. Use them in onboarding or settings to tell people how your AI behaves.</p>
        <div className="ai-rules-wide">
          <AiRules headingLevel={3} />
        </div>
      </Section>

      <Section title="Eight rules" id="rules">
        <ol className="ai-rule-list">
          {RULES.map((r) => (
            <li key={r.title}>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
              <ul>
                {r.how.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <p className="muted">
                Components:{" "}
                {r.slugs.map((s, i) => (
                  <span key={s}>
                    {i > 0 && ", "}
                    <Link href={`/docs/${s}/`}>{title(s)}</Link>
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Colour, motion and elevation" id="look">
        <p>
          AI in Neev has no colour of its own. No gradients, sparkles, glowing edges or shimmering text: they say “AI” without saying anything useful, and
          every other product uses them too. Three quiet signs do the work.
        </p>
        <SpecTable
          label="How AI shows itself"
          head={["Sign", "Means", "Component"]}
          rows={[
            [<WorkMark key="a" />, "AI is working. The words beside it say on what.", <Link key="al" href="/docs/work-indicator/">Work indicator</Link>],
            [<AiMark key="b" size="sm" />, "You are talking to the assistant. Once per screen, at the start.", <Link key="bl" href="/docs/ai-indicators/">AI indicators</Link>],
            [<AiLabel key="c" />, "AI wrote or changed this. Hover or focus it for the note.", <Link key="cl" href="/docs/ai-indicators/">AI indicators</Link>],
          ]}
        />
        <ul>
          <li>Only one thing moves for AI at a time, and it stops the moment the work stops.</li>
          <li>With reduced motion the arch stands still and the words carry the message.</li>
          <li>An answer uses the whole column, like a page. Keep bubbles for what people wrote.</li>
          <li>AI buttons are ordinary buttons. AI is part of the product, not a layer above it.</li>
        </ul>
        <DoDont
          doThis={<p>Say what people get: “Summarise notes”, “Draft a reply”.</p>}
          notThis={<p>Don’t decorate a button to show it uses AI, and don’t call it “Magic” or “Ask AI” when it does one clear thing.</p>}
        />
      </Section>

      <Section title="Voice and tone" id="writing">
        <p>The AI’s words are part of the interface. Write the status lines, labels and system messages around it with the same care.</p>
        <div className="table-scroll" role="region" aria-label="Table, scrolls sideways" tabIndex={0}>
          <table className="ai-writing">
            <thead>
              <tr>
                <th scope="col">Rule</th>
                <th scope="col">Write</th>
                <th scope="col">Not</th>
              </tr>
            </thead>
            <tbody>
              {WRITING.map(([rule, yes, no]) => (
                <tr key={rule}>
                  <th scope="row">{rule}</th>
                  <td>{yes}</td>
                  <td>{no}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>Streaming text is not read word by word. The thread announces the whole reply once it finishes.</li>
          <li>The thread follows new text only while you are at the bottom, so reading earlier messages is never interrupted.</li>
          <li>Status, confidence and step state are always said in words, never by colour or motion alone.</li>
          <li>Markdown from a model becomes React elements. Raw HTML shows as text, and only safe links work.</li>
        </ul>
      </Section>

      <Section title="Which component" id="pick">
        <SpecTable
          label="Which AI component to use"
          head={["You need", "Use"]}
          rows={[
            ["A help assistant on every page", "chatbot"],
            ["A full chat app, like a work assistant", "assistant-chat"],
            ["Your own chat layout", "chat-thread"],
            ["Text that arrives in a field or page", "writing-in-place"],
            ["A document the chat works on", "document-canvas"],
            ["Edits to text people already have", "change-review"],
            ["A whole suggested reply", "ai-suggestion"],
            ["What an agent did overnight", "run-history"],
            ["A first screen for an assistant", "needs-you"],
            ["A button that starts AI work", "ai-button"],
            ["Any action with consequences", "approval-card"],
          ].map(([need, slug]) => [need, <Link key={slug} href={`/docs/${slug}/`}>{title(slug)}</Link>])}
        />
      </Section>

      <Section title="Connect your model" id="connect">
        <p>
          Every chat component takes a <code>respond</code> function. Return the answer, or stream it. Call your model from your own server, so the API key never
          reaches the browser. More on the <Link href="/docs/use-chat/">chat engine</Link> page.
        </p>
        <CodeBlock
          title="app/assistant.tsx"
          code={`"use client";
import { AssistantChat, textStreamResponder } from "@amanthakur/neev";

// Your route calls the model and streams plain text back.
const respond = textStreamResponder({ url: "/api/chat" });

export default function Assistant() {
  return <AssistantChat respond={respond} storageKey="my-app-chats" />;
}`}
        />
      </Section>
    </article>
  );
}
