"use client";

// Example support page. Articles and answers are made up; the AI answer is scripted.
import { useRef, useState, type FormEvent } from "react";
import {
  AiLabel,
  Button,
  Chatbot,
  Details,
  Icon,
  Lozenge,
  Field,
  Input,
  Markdown,
  NeevCharacter,
  SearchField,
  SectionHeader,
  Select,
  SourceList,
  Textarea,
  ThinkingTrace,
  toast,
  type IconSource,
  type Source,
  createMockResponder,
} from "@amanthakur/neev";
import { team, truck } from "@amanthakur/neev/icons";
import { AppShell } from "../_shell/app-shell";
import "./support.css";

const TOPICS: { icon: IconSource; title: string; text: string }[] = [
  { icon: truck, title: "Orders and shipping", text: "Change an address, split an order, print labels." },
  { icon: "credit", title: "Payments and refunds", text: "Payouts, refunds and failed payments." },
  { icon: "chat", title: "Ask Neev and agents", text: "What the AI can see, limits and agents." },
  { icon: team, title: "Team and access", text: "Invite people, roles and sign-in." },
];
const ARTICLES: Source[] = [
  { id: "1", title: "Refund an order, in full or in part", url: "#refunds", meta: "Payments and refunds" },
  { id: "2", title: "When refunds reach the customer", url: "#refund-times", meta: "Payments and refunds" },
  { id: "3", title: "Change the delivery address before shipping", url: "#address", meta: "Orders and shipping" },
];
const FAQ = [
  { q: "Can the AI see my customers’ payment details?", a: "No. Ask Neev can see order totals and payment status, never card or bank numbers. You choose what else it reads under Integrations." },
  { q: "How long do refunds take?", a: "We send the refund the same day. Cards show it in 5 to 7 working days; UPI usually within a day." },
  { q: "Can I undo a sent invoice?", a: "You can cancel it and send a corrected one. The customer gets an email saying the first one was cancelled." },
  { q: "What happens when we run out of AI messages?", a: "Ask Neev stops answering until midnight. Everything else keeps working. You can buy more from Billing." },
];

export function Support() {
  const [q, setQ] = useState("How do I refund half an order?");
  const [answer, setAnswer] = useState<"idle" | "thinking" | "done">("idle");
  const [helped, setHelped] = useState<"yes" | "no" | null>(null);
  const contact = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const ask = () => {
    if (!q.trim()) return;
    clearTimeout(timer.current);
    setHelped(null);
    setAnswer("thinking");
    timer.current = setTimeout(() => setAnswer("done"), 1600);
  };
  const send = (e: FormEvent) => {
    e.preventDefault();
    toast.success("Message sent. We reply within one working day.");
    (e.currentTarget as HTMLFormElement).reset();
  };

  return (
    <AppShell page="support" title="Help and support" actions={<Lozenge tone="success">All systems working</Lozenge>}>
      <section className="sup__hero" aria-labelledby="sup-h">
        <h2 id="sup-h">How can we help?</h2>
        <SearchField label="Search help" placeholder="Ask a question or search articles" value={q} onChange={setQ} onSubmit={ask} size="lg" shortcut="/" />
        <div className="sup__ask">
          <Button variant="primary" onClick={ask} loading={answer === "thinking"}>
            Ask Neev
          </Button>
          <span>Answers come from our help articles, with links to each one.</span>
        </div>
      </section>

      {answer !== "idle" && (
        <section className="sup__answer" aria-labelledby="sup-ans" aria-busy={answer === "thinking"}>
          <div className="sup__answer-head">
            <NeevCharacter kind="round" size={44} state={answer === "thinking" ? "thinking" : "idle"} mood={helped === "yes" ? "happy" : "calm"} />
            <h2 id="sup-ans">Answer</h2>
            <AiLabel />
          </div>
          <ThinkingTrace
            streaming={answer === "thinking"}
            durationMs={answer === "done" ? 1600 : undefined}
            steps={[
              { id: "1", title: "Searching 214 help articles", status: answer === "thinking" ? "running" : "done", detail: "Found 3 about refunds." },
              ...(answer === "done" ? [{ id: "2", title: "Reading the refund articles", status: "done" as const }] : []),
            ]}
          />
          {answer === "done" && (
            <>
              <Markdown sources={ARTICLES}>
                {"Open the order, choose **Refund**, then pick the items to refund or type an amount [1]. Shipping is refunded only if you tick it. The customer sees the money in 5 to 7 working days on a card, sooner on UPI [2]."}
              </Markdown>
              <SourceList sources={ARTICLES.slice(0, 2)} />
              <div className="sup__helped" role="group" aria-label="Did this answer help?">
                {helped === null ? (
                  <>
                    <span>Did this help?</span>
                    <Button size="sm" icon="thumb-up" onClick={() => setHelped("yes")}>
                      Yes
                    </Button>
                    <Button
                      size="sm"
                      icon="thumb-down"
                      onClick={() => {
                        setHelped("no");
                        contact.current?.scrollIntoView({ behavior: "smooth" });
                        contact.current?.focus();
                      }}
                    >
                      No, contact us
                    </Button>
                  </>
                ) : (
                  <span role="status">{helped === "yes" ? "Thanks, glad it helped." : "Sorry it didn’t. Tell us below and a person will reply."}</span>
                )}
              </div>
            </>
          )}
        </section>
      )}

      <section aria-labelledby="topics-h" className="sup__section">
        <SectionHeader titleId="topics-h" title="Browse by topic" headingLevel={2} divider={false} />
        <ul className="sup__topics">
          {TOPICS.map((t) => (
            <li key={t.title}>
              <a href={`#${t.title.toLowerCase().replace(/\W+/g, "-")}`}>
                <Icon name={t.icon} />
                <strong>{t.title}</strong>
                <span>{t.text}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="faq-h" className="sup__section">
        <SectionHeader titleId="faq-h" title="Common questions" headingLevel={2} divider={false} />
        <div>
          {FAQ.map((f, i) => (
            <Details key={f.q} name="faq" summary={f.q} defaultOpen={i === 0}>
              {f.a}
            </Details>
          ))}
        </div>
      </section>

      <section aria-labelledby="contact-h" className="sup__section sup__contact">
        <h2 id="contact-h" ref={contact} tabIndex={-1}>
          Still stuck? Write to us
        </h2>
        <p className="shell__muted">A person replies within one working day, Monday to Saturday.</p>
        <form onSubmit={send} className="sup__form">
          <Field label="Topic">
            <Select defaultValue="Payments and refunds">
              {TOPICS.map((t) => (
                <option key={t.title}>{t.title}</option>
              ))}
              <option>Something else</option>
            </Select>
          </Field>
          <Field label="Order number" description="If it’s about an order. Starts with NV.">
            <Input placeholder="NV-4818" />
          </Field>
          <Field label="What happened" wide>
            <Textarea rows={4} required />
          </Field>
          <div className="sup__send">
            <Button type="submit" variant="primary" icon="send">
              Send message
            </Button>
          </div>
        </form>
      </section>
      <Chatbot
        title="Neev Help"
        greeting="Ask me anything about running your shop on Neev."
        respond={createMockResponder({ text: "In this example I only know about refunds: open the order, choose **Refund**, and pick the items or an amount." }, { speed: 16 })}
        suggestions={[{ prompt: "How do refunds work?" }]}
      />
    </AppShell>
  );
}
