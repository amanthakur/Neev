"use client";

// Example sign in for an AI tool for developers. Providers come first, because most developers sign
// in with one. The right side runs a small agent job, and stops where a person has to decide.
import { useState } from "react";
import { NeevCharacter, NeevIcon, AgentProgress, ApprovalCard, useStepRunner, type ApprovalState } from "@amanthakur/neev";
import { AuthFlow } from "../_auth/flow";
import { AuthFrame } from "../_auth/frame";
import "./neev-labs.css";

const DETAILS = ["3 items are running out", "Bagru is the cheapest", "40 pieces, for six weeks"];

function Job() {
  const [state, setState] = useState<ApprovalState>("pending");
  const run = useStepRunner(["Count stock", "Compare 3 suppliers", "Work out quantities"], { stepDuration: 2200 });
  const steps = [
    ...run.steps.map((s, i) => ({ ...s, detail: s.status === "done" ? DETAILS[i] : undefined })),
    { id: "ask", label: "Ask you before it orders", status: !run.done ? ("pending" as const) : state === "pending" ? ("running" as const) : ("done" as const) },
  ];
  return (
    <div className="nl">
      <AgentProgress headingLevel={2} title="Restock check" steps={steps} startedAt={run.startedAt} />
      <div className="nl__ask" data-on={run.done || undefined} inert={!run.done}>
        <ApprovalCard
          title="Order 40 bedsheets from Bagru?"
          facts={[{ label: "Total", value: "₹92,000" }, { label: "Arrives", value: "12 January" }]}
          approveLabel="Place order"
          state={state}
          onApprove={() => setState("approved")}
          onReject={() => setState("rejected")}
          approvedMessage="In the real app, the order would go out now."
          rejectedMessage="Nothing was ordered."
        />
      </div>
    </div>
  );
}

export function NeevLabs() {
  return (
    <AuthFrame product="Neev Labs" mark={<NeevIcon size={24} />} artLabel="An agent at work" art={<Job />}>
      <AuthFlow
        product="Neev Labs"
        emblem={<NeevCharacter kind="pointed" look="pointer" size={80} />}
        align="center"
        providers={["Google", "GitHub"]}
        providersFirst
        signIn={{ title: "Build your first agent", lead: "Sign in, or create an account with the same buttons." }}
        doneHref="../agent-builder/"
        doneLabel="Open the agent builder"
      />
    </AuthFrame>
  );
}
