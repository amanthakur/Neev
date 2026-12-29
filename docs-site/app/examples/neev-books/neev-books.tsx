"use client";

// Example sign in for a plain business app: invoicing, no AI. The same page and steps as the others;
// the words, the picture and one tint from the teal palette change.
import { NeevIcon, NeevCharacter, Icon, Lozenge } from "@amanthakur/neev";
import { AuthFlow } from "../_auth/flow";
import { AuthFrame } from "../_auth/frame";
import "./neev-books.css";

const LINES = [
  ["Indigo stoles", "120", "₹42,000"],
  ["Block printing", "1 day", "₹6,200"],
  ["GST, 5%", "", "₹2,410"],
];

function Invoice() {
  return (
    <div className="af__sheet nb">
      <header>
        <div>
          <h2>Invoice 1042</h2>
          <p>Asha Textiles, Jaipur</p>
        </div>
        <Lozenge tone="success">Paid</Lozenge>
      </header>
      <p className="nb__sum">₹50,610</p>
      <table>
        <caption className="nv-sr-only">What the invoice is for</caption>
        <tbody>
          {LINES.map(([what, n, total]) => (
            <tr key={what}>
              <th scope="row">{what}</th>
              <td>{n}</td>
              <td>{total}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ol>
        <li><Icon name="check" /><span>Sent in Hindi and English</span><time>2 December</time></li>
        <li><Icon name="check" /><span>Reminder sent</span><time>6 December</time></li>
        <li><Icon name="check" /><span>Paid by bank transfer, 3 days early</span><time>9 December</time></li>
      </ol>
    </div>
  );
}

export function NeevBooks() {
  return (
    <AuthFrame
      product="Neev Books"
      mark={<NeevIcon size={24} />}
      tint="color-mix(in oklab, var(--nv-teal-500) 14%, var(--nv-surface))"
      artLabel="An invoice in Neev Books"
      art={<Invoice />}
    >
      <AuthFlow product="Neev Books" emblem={<NeevCharacter kind="stepped" look="pointer" size={80} />} providers={["Google", "Apple"]} signIn={{ title: "Get paid on time", lead: "Sign in to your invoices." }} signUp={{ title: "Start your free account" }} doneHref="../finance/" doneLabel="Go to your invoices" />
    </AuthFrame>
  );
}
