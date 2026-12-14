import type { Metadata } from "next";
import Link from "next/link";
import { AiRules } from "neev";
import { CodeBlock } from "@/components/code-block";
import { PageHeader, Section } from "@/components/prose";
import { pageBySlug } from "@/lib/content";

export const metadata: Metadata = {
  title: "Designing for AI",
  description: "How Neev's AI components keep people informed and in charge, and which one to use when.",
};

const MOMENTS: [string, string, string][] = [
  ["Before people ask", "Show what it does well and what it can’t do, so the first question is a good one.", "prompt-suggestions"],
  ["While it works", "Say exactly what it is doing, step by step. Let people stop it.", "ai-indicators"],
  ["When it answers", "Point to where each fact came from. Say how sure it is when that matters.", "sources"],
  ["Before it acts", "Show what will happen and to whom, and wait for a yes. Warn when it can’t be undone.", "approval-card"],
  ["After it answers", "Let people copy, retry, edit their question and say whether it helped.", "chat-thread"],
];

const WRITING: [string, string, string][] = [
  ["Say what it is doing", "“Reading 3 invoices”", "“Thinking…” or “Working on it”"],
  ["Name the action on the button", "“Send emails”", "“Confirm” or “OK”"],
  ["State limits plainly", "“Can’t see payments”", "“As an AI, I am unable to…”"],
  ["Admit doubt with a reason", "“Low confidence: only one source says this”", "A confident tone with no source"],
  ["Thank, then act on feedback", "“Thanks for the feedback”", "“I’m so sorry for the confusion!”"],
];

const PICK: [string, string][] = [
  ["A help assistant on every page", "chatbot"],
  ["A full chat app, like a work assistant", "assistant-chat"],
  ["Your own chat layout", "chat-thread"],
  ["AI writing inside a form or editor", "ai-indicators"],
  ["Any action with consequences", "approval-card"],
];

export default function DesigningForAi() {
  return (
    <article>
      <PageHeader
        title="Designing for AI"
        lede="Neev is built for products where AI does real work. These rules keep people informed and in charge of it, and every AI component follows them."
      />

      <Section title="Four rules" id="rules">
        <p>The panels below are a component, AiRules. Use them in onboarding or a settings page to tell people how your AI behaves.</p>
        <div className="ai-rules-wide">
          <AiRules headingLevel={3} />
        </div>
      </Section>

      <Section title="Say it is AI" id="disclose">
        <ul>
          <li>Mark anything AI wrote or changed with an <Link href="/docs/ai-indicators/">AI label</Link>, and keep the mark beside the assistant’s name.</li>
          <li>Say that answers can be wrong once, under the message box, not on every reply.</li>
          <li>The purple-to-pink gradient means AI and only AI. Don’t use it for decoration or for features without AI, so people learn what it means.</li>
        </ul>
      </Section>

      <Section title="The moments that matter" id="moments">
        <p>An AI feature has five moments. Each one links to the component made for it.</p>
        <ol className="ai-moments">
          {MOMENTS.map(([title, body, slug]) => (
            <li key={title}>
              <strong>
                <Link href={`/docs/${slug}/`}>{title}</Link>.
              </strong>{" "}
              {body}
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Keep people in charge" id="control">
        <ul>
          <li><strong>Stop at any time.</strong> While an answer streams, the send button becomes Stop, and Escape stops it too. What arrived stays, marked as stopped.</li>
          <li><strong>Change the question.</strong> People can edit what they sent; the answer after it is replaced.</li>
          <li><strong>Ask before acting.</strong> Sending, paying, deleting and publishing always go through an <Link href="/docs/approval-card/">approval card</Link>. The AI never takes those steps on its own.</li>
          <li><strong>Errors offer a way forward.</strong> A failed reply says what went wrong and offers Try again.</li>
        </ul>
      </Section>

      <Section title="Writing for AI" id="writing">
        <p>The AI’s words are part of the interface. Write the status lines, labels and system messages around it with the same care.</p>
        <div className="table-scroll">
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
          <li>Status, confidence and step state are always said in words, never by colour or motion alone. The moving status mark stops with reduced motion.</li>
          <li>Markdown from a model is turned into React elements. Raw HTML shows as text, and only safe links work.</li>
        </ul>
      </Section>

      <Section title="Which component" id="pick">
        <ul>
          {PICK.map(([need, slug]) => (
            <li key={slug}>
              {need}: <Link href={`/docs/${slug}/`}>{pageBySlug(slug)?.title}</Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Connect your model" id="connect">
        <p>
          Every chat component takes a <code>respond</code> function. Return the answer, or stream it. Call your model from your own server, so the API key never reaches the browser. More on the{" "}
          <Link href="/docs/use-chat/">chat engine</Link> page.
        </p>
        <CodeBlock
          title="app/assistant.tsx"
          code={`"use client";
import { AssistantChat, textStreamResponder } from "neev";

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
