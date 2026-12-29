"use client";

import { useState } from "react";
import { Button, Code, Questionnaire } from "@amanthakur/neev";

export default function QuestionnaireDemo() {
  const [answers, setAnswers] = useState<string>();
  const [key, setKey] = useState(0);
  return (
    <div className="demo-wide demo-stack">
      <Questionnaire
        key={key}
        title="A few details so the report fits your shop"
        onSubmit={(a) => setAnswers(JSON.stringify(a))}
        onSkip={() => setAnswers("Skipped: the assistant uses December, by channel.")}
        questions={[
          { id: "range", prompt: "Which months should the report cover?", type: "single", options: [{ value: "dec", label: "December only" }, { value: "q4", label: "October to December", description: "Shows the festival season" }] },
          { id: "split", prompt: "How should sales be split?", type: "multiple", allowOther: true, options: [{ value: "channel", label: "By channel" }, { value: "city", label: "By city" }, { value: "product", label: "By product" }] },
          { id: "note", prompt: "Anything the report must mention?", type: "text", placeholder: "The two hotel orders" },
        ]}
      />
      {answers && (
        <>
          <Code>{answers}</Code>
          <Button
            size="sm"
            icon="refresh"
            onClick={() => {
              setAnswers(undefined);
              setKey((k) => k + 1);
            }}
          >
            Ask again
          </Button>
        </>
      )}
    </div>
  );
}
