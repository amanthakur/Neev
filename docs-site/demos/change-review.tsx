"use client";

import { useState } from "react";
import { ChangeReview, type ChangeState } from "@amanthakur/neev";

export default function ChangeReviewDemo() {
  const [state, setState] = useState<ChangeState>("pending");
  return (
    <div className="demo-wide">
      <ChangeReview
        before="Namaste Ramesh ji, please process the attached order. Could the bedsheets come first, by 12 January?"
        after="Namaste Ramesh ji, your indigo sold out twice this month. Could the bedsheets come first, by 12 January?"
        reason="Warmer opening"
        by="Neev"
        state={state}
        onKeep={() => setState("kept")}
        onUndo={() => setState("undone")}
      />
    </div>
  );
}
