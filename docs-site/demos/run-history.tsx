"use client";

import { useState } from "react";
import { Button, Card, CardHeader, RunHistory, type RunEvent } from "@amanthakur/neev";

const DONE: RunEvent[] = [
  { id: "1", title: "Counted stock", detail: "3 items will run out within two weeks", time: "02:10", status: "done" },
  { id: "2", title: "Compared supplier prices", detail: "Bagru is 8% cheaper than last month", time: "02:14", status: "done" },
];

export default function RunHistoryDemo() {
  const [approved, setApproved] = useState(false);
  return (
    <div className="demo-stack">
      <Card>
        <CardHeader title="Restock check" description="Ran last night" />
        <RunHistory
          events={[
            ...DONE,
            approved
              ? { id: "3", title: "You approved the order", detail: "Sent to Bagru dye house", time: "Now", status: "done" }
              : { id: "3", title: "Waiting for your approval", detail: "The order comes to ₹1,84,600", time: "02:40", status: "waiting" },
          ]}
        >
          {!approved && (
            <Button variant="primary" onClick={() => setApproved(true)}>
              Approve order
            </Button>
          )}
        </RunHistory>
      </Card>
    </div>
  );
}
