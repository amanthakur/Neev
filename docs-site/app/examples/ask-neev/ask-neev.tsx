"use client";

// Example sign in for an AI product. Before signing in, people can try it: pick a question on the
// left and read a real answer with its sources.
import { useState } from "react";
import { NeevCharacter, AiMark, Markdown, PromptSuggestions, SourceList, type Source } from "@amanthakur/neev";
import { AuthFlow } from "../_auth/flow";
import { AuthFrame } from "../_auth/frame";
import "./ask-neev.css";

const ANSWERS: { q: string; a: string; sources: Source[] }[] = [
  {
    q: "What sold best in Jaipur this week?",
    a: "# Indigo block-print stoles, 142 sold\n\nThat is 18% more than last week [1]. Most went to people who have bought before, so tell them first when you restock [2].",
    sources: [
      { id: "1", title: "Orders, 14 to 20 December", meta: "611 orders" },
      { id: "2", title: "Customer list", meta: "Returning customers, 38%" },
    ],
  },
  {
    q: "Which orders are late?",
    a: "# Two quilts are late\n\nKabir Mehta has waited four days too long, and Ananya Iyer two [1]. Both parcels left Jaipur this morning and should arrive on Thursday [2].",
    sources: [
      { id: "1", title: "Open orders", meta: "46 orders" },
      { id: "2", title: "Courier tracking", meta: "Checked 5 minutes ago" },
    ],
  },
  {
    q: "What should I reorder?",
    a: "# Order 40 indigo bedsheets\n\nYou have four left and sell about seven a week [1]. Bagru raises its prices on 5 January, so order before then [2].",
    sources: [
      { id: "1", title: "Stock count", meta: "21 December" },
      { id: "2", title: "Bagru price list", meta: "Page 2" },
    ],
  },
];

function TryIt() {
  const [i, setI] = useState(0);
  const x = ANSWERS[i];
  return (
    <div className="an">
      <div className="an__chat" key={i} aria-live="polite">
        <p className="af__you">{x.q}</p>
        <Markdown headingLevel={2} sources={x.sources}>{x.a}</Markdown>
        <SourceList sources={x.sources} />
      </div>
      <PromptSuggestions layout="chips" label="Try a question" suggestions={ANSWERS.filter((_, n) => n !== i).map((a) => ({ prompt: a.q }))} onPick={(q) => setI(ANSWERS.findIndex((a) => a.q === q))} />
    </div>
  );
}

export function AskNeev() {
  return (
    <AuthFrame product="Ask Neev" mark={<AiMark size="sm" />} side="end" artLabel="Try Ask Neev" art={<TryIt />}>
      <AuthFlow
        product="Ask Neev"
        emblem={<NeevCharacter kind="round" look="pointer" size={76} />}
        providers={["Google"]}
        signIn={{ title: "Ask your studio", lead: "Sign in to ask about your own sales and stock." }}
        doneHref="../ai-chat/"
        doneLabel="Open Ask Neev"
      />
    </AuthFrame>
  );
}
