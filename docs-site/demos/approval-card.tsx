"use client";

import { ApprovalCard, Button } from "neev";
import { useState } from "react";

type State = "pending" | "approved" | "rejected";

export default function ApprovalCardDemo() {
  const [state, setState] = useState<State>("pending");
  return (
    <div className="demo-stack">
      <ApprovalCard
        title="Email 3 customers about the delay"
        description="Neev wrote these from the order notes."
        risk="irreversible"
        state={state}
        approveLabel="Send emails"
        onApprove={() => setState("approved")}
        onReject={() => setState("rejected")}
        approvedMessage="Sent to Meera, Kabir and Ananya."
      >
        To: Meera Joshi, Kabir Rao, Ananya Iyer
        <br />
        Subject: Your quilt ships on Friday
      </ApprovalCard>
      {state !== "pending" && (
        <Button variant="ghost" size="sm" onClick={() => setState("pending")}>
          Reset the demo
        </Button>
      )}
    </div>
  );
}
