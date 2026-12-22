"use client";

// Example sign in for an AI-native product. The left panel shows one real answer with its sources;
// the right panel holds the shared sign-in flow.
import { AiMark, BlockPrint, ThemeToggle } from "neev";
import { AuthFlow } from "../_auth/flow";
import "../_auth/auth.css";
import "./ask-neev.css";

const Mark = () => <AiMark size="lg" />;

export function AskNeev() {
  return (
    <div className="an">
      <section className="an__story" data-theme="dark" aria-label="About Ask Neev">
        <BlockPrint className="an__print" columns={6} rows={2} stamp />
        <figure className="an__chat" aria-label="An example question and answer">
          <p className="an__you">What sold best in Jaipur this week?</p>
          <div className="an__reply">
            <p>
              <strong>Indigo block-print stoles</strong>, 142 sold, up 18% on last week. Most went to repeat buyers, so tell them first when you restock.
            </p>
            <p className="an__source">From 611 orders, 14 to 20 December</p>
          </div>
        </figure>
        <div className="an__pitch">
          <h2>Answers from your own studio data</h2>
          <p>Ask about sales, stock and customers. Every answer shows where it came from.</p>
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
