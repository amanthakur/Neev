"use client";

import { ApprovalCard, Button, toast } from "@amanthakur/neev";
import { useState } from "react";

type State = "pending" | "approved" | "rejected";

export default function ApprovalCardDemo() {
  const [state, setState] = useState<State>("pending");
  return (
    <div className="demo-stack">
      <ApprovalCard
        title="Order 40 bedsheets from Bagru?"
        facts={[
          { label: "Total", value: "₹92,000" },
          { label: "Arrives", value: "12 January" },
          { label: "Paid from", value: "Studio account" },
        ]}
        risk="irreversible"
        state={state}
        approveLabel="Place order"
        onApprove={() => setState("approved")}
        onEdit={() => toast("Opens the order, so you can change it")}
        onReject={() => setState("rejected")}
        approvedMessage="Sent to Bagru. It arrives on 12 January."
      />
      {state !== "pending" && (
        <Button variant="ghost" size="sm" onClick={() => setState("pending")}>
          Reset the demo
        </Button>
      )}
    </div>
  );
}
