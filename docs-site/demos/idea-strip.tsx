"use client";

import { IdeaStrip, toast } from "@amanthakur/neev";

export default function IdeaStripDemo() {
  return (
    <div className="demo-wide">
      <IdeaStrip
        onPick={(prompt) => toast(`You picked “${prompt}”`)}
        ideas={[
          { prompt: "Turn it into a document", icon: "doc" },
          { prompt: "Put it in Hindi", icon: "globe" },
          { prompt: "Make it shorter", icon: "edit" },
          { prompt: "Write a message to Ramesh about it", label: "Tell Ramesh", icon: "mail" },
          { prompt: "Compare it with December", icon: "chart" },
          { prompt: "Add it to my tasks", icon: "list" },
        ]}
      />
    </div>
  );
}
