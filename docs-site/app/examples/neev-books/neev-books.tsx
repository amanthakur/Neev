"use client";

// Example sign in for a plain business app: invoicing, no AI. The same flow as the AI examples;
// only the words and the panel change. The panel's colours come from the teal palette family.
import { Icon, Lozenge, ProgressTracker, ThemeToggle, type IconName } from "neev";
import { AuthFlow } from "../_auth/flow";
import "../_auth/auth.css";
import "./neev-books.css";

const STATS: [IconName, string, string][] = [
  ["doc", "Invoices", "in two languages"],
  ["rupee", "GST", "worked out for you"],
  ["bell", "Reminders", "for late bills"],
];

export function NeevBooks() {
  return (
    <div className="nb">
      <div className="nb__form">
        <div className="nb__brand">
          <span className="nb-mark" aria-hidden="true">
            <Icon name="book" />
          </span>
          <strong>Neev Books</strong>
          <span className="nb__theme">
            <ThemeToggle />
          </span>
        </div>
        <main className="nb__main">
          <AuthFlow
            product="Neev Books"
            providers={["Google", "Apple"]}
            signIn={{ title: "Sign in to Neev Books" }}
            signUp={{ title: "Start your free account" }}
            doneHref="../finance/"
            doneLabel="Go to your invoices"
            legal={
              <>
                By signing up you agree to the <a href="#">terms and conditions</a>.
              </>
            }
          />
        </main>
        <p className="au-demo">Example only. Try the password <code>wrong</code> or the code <code>000000</code>.</p>
      </div>

      <section className="nb__panel" aria-label="What Neev Books does">
        <ul className="nb__stats">
          {STATS.map(([icon, n, what]) => (
            <li key={what}>
              <span className="nb__stat-icon" aria-hidden="true">
                <Icon name={icon} />
              </span>
              <span>
                <strong>{n}</strong> {what}
              </span>
            </li>
          ))}
        </ul>

        <figure className="nb__invoice" aria-label="An example invoice">
          <div className="nb__invoice-head">
            <div>
              <p className="nb__muted">Invoice 1042</p>
              <p className="nb__client">Asha Textiles, Jaipur</p>
            </div>
            <Lozenge tone="success">Paid</Lozenge>
          </div>
          <dl>
            <div>
              <dt>Indigo stoles, 120</dt>
              <dd>₹42,000</dd>
            </div>
            <div>
              <dt>Block printing</dt>
              <dd>₹6,200</dd>
            </div>
            <div className="nb__total">
              <dt>Total</dt>
              <dd>₹48,200</dd>
            </div>
          </dl>
          <p className="nb__muted">Paid 3 days early by bank transfer</p>
        </figure>

        <div className="nb__journey">
          <p>Every invoice, start to finish</p>
          <ProgressTracker
            label="Invoice journey"
            steps={[
              { id: "create", label: "Create", status: "done" },
              { id: "send", label: "Send", status: "done" },
              { id: "paid", label: "Paid", status: "current" },
              { id: "rec", label: "Reconciled", status: "todo" },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
