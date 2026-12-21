"use client";

// Example sign in for an AI-native product. The left panel shows what the assistant does, in the
// AI gradient that Neev keeps for AI; the right panel holds the shared sign-in flow.
import { AvatarGroup, Icon, ThemeToggle } from "neev";
import { AuthFlow } from "../_auth/flow";
import "../_auth/auth.css";
import "./ask-neev.css";

const Mark = () => (
  <span className="an-mark" aria-hidden="true">
    <Icon name="spark" />
  </span>
);

export function AskNeev() {
  return (
    <div className="an">
      <section className="an__story" aria-label="About Ask Neev">
        <div className="an__brand">
          <Mark />
          <strong>Ask Neev</strong>
        </div>
        <div className="an__chat" aria-hidden="true">
          <p className="an__you">What sold best in Jaipur this week?</p>
          <div className="an__reply">
            <Mark />
            <p>
              <strong>Indigo block-print stoles</strong>, 142 sold, up 18% on last week. Most went to repeat buyers, so a restock note to them could work well.
            </p>
          </div>
        </div>
        <div className="an__pitch">
          <h2>Answers from your own studio data</h2>
          <p>Ask about sales, stock and customers in plain words. Every answer shows where it came from.</p>
        </div>
      </section>

      <div className="an__side">
        <main className="an__card">
          <AuthFlow
            product="Ask Neev"
            mark={<Mark />}
            providers={["Google"]}
            signIn={{ title: "Welcome back", lead: <>Sign in to ask about your studio. New here? <a className="au-link" href="#sign-up">Create an account</a></> }}
            doneHref="../ai-chat/"
            doneLabel="Open Ask Neev"
            legal={
              <>
                By continuing you agree to the <a href="#">terms</a> and <a href="#">privacy policy</a>.
              </>
            }
          />
        </main>
        <aside className="an__proof" aria-label="Who uses Ask Neev">
          <AvatarGroup size="sm" max={3} people={[{ name: "Asha Rao" }, { name: "Kabir Shah" }, { name: "Leela Iyer" }, { name: "Ravi Menon" }]} label="Studios using Ask Neev" />
          <p>
            <strong>2,400 studios</strong> ask Neev every day
          </p>
        </aside>
        <p className="au-demo">
          Example only. Any details work. Try the password <code>wrong</code> or the code <code>000000</code> to see the errors.
        </p>
      </div>
      <div className="an__theme">
        <ThemeToggle />
      </div>
    </div>
  );
}
