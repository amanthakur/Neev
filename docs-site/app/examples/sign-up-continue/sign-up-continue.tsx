"use client";

// Example: sign up only when it's needed. People can look around the app; when they try to send
// a message, a passwordless sign up appears over it, and the message goes once they're in.
import { NeevMark } from "@/components/neev-mark";
import { useEffect, useRef, useState } from "react";
import { Button, Icon, Textarea, ThemeToggle, type IconName } from "neev";
import { AuthFlow } from "../_auth/flow";
import "../_auth/auth.css";
import "./sign-up-continue.css";

const RAIL: [IconName, string][] = [
  ["new-chat", "New chat"],
  ["clock", "History"],
  ["layers", "Library"],
  ["grid", "Apps"],
  ["chart", "Reports"],
];

export function SignUpContinue() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [draft, setDraft] = useState("Draft my Q4 sales report for the team");
  const [sent, setSent] = useState<string[]>([]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  // Sign up waits until it's needed. A link straight to a step (#code…) opens it, for the docs.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (location.hash.length > 1) setOpen(true);
  }, []);

  const send = () => {
    if (!draft.trim()) return;
    if (!signedIn) return setOpen(true);
    setSent((s) => [...s, draft.trim()]);
    setDraft("");
  };

  return (
    <div className="su">
      <nav className="su__rail" aria-label="App">
        <NeevMark className="su__logo" />
        {RAIL.map(([icon, label]) => (
          <Button key={label} size="icon" icon={icon} aria-label={label} variant="ghost" onClick={() => !signedIn && setOpen(true)} />
        ))}
        <span className="su__grow" />
        <ThemeToggle />
        <Button size="icon" icon="user" aria-label={signedIn ? "Your account" : "Sign up or sign in"} variant="ghost" onClick={() => !signedIn && setOpen(true)} />
      </nav>

      <main className="su__main">
        {sent.length === 0 ? (
          <div className="su__hello">
            <h1>What should Neev do next?</h1>
            <p>Ask about your sales, stock or customers. {signedIn ? "You’re signed in." : "You can look around; sign up to send."}</p>
          </div>
        ) : (
          <ol className="su__thread" aria-label="Conversation">
            {sent.map((m, i) => (
              <li key={i}>
                <p className="su__you">{m}</p>
                <p className="su__reply">
                  <Icon name="spark" /> On it. I’ll put the draft in your reports when it’s ready, usually in about a minute.
                </p>
              </li>
            ))}
          </ol>
        )}
        <form
          className="su__composer"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <Textarea aria-label="Message" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask Neev anything" rows={2} />
          <Button type="submit" variant="primary" icon="arrow-up" disabled={!draft.trim()}>
            Send
          </Button>
        </form>
        {!signedIn && !open && (
          <p className="su__nudge">
            You can look around without an account. Press Send, or{" "}
            <button type="button" className="au-link" onClick={() => setOpen(true)}>
              sign up now
            </button>
            .
          </p>
        )}
      </main>

      <dialog ref={dialog} className="su__dialog" aria-labelledby="su-title" onClose={() => setOpen(false)}>
        <AuthFlow
          product="Neev"
          mode="passwordless"
          align="center"
          headingId="su-title"
          providers={["Apple", "Google"]}
          providersFirst
          signIn={{
            title: "Sign up to send this to Neev",
            lead: (
              <>
                Free while you try it. New or returning, it’s the same: we email you a code. By continuing you agree to the <a href="#">privacy policy</a>.
              </>
            ),
          }}
          remember={false}
          onDone={() => {
            setSignedIn(true);
            setOpen(false);
            history.replaceState(null, "", location.pathname);
            setSent((s) => [...s, draft.trim()]);
            setDraft("");
          }}
          extra={
            <Button variant="ghost" className="au-wide" onClick={() => setOpen(false)}>
              Not now
            </Button>
          }
        />
        <p className="au-demo">Example only. Any email works. The code 000000 shows the error.</p>
      </dialog>
    </div>
  );
}
