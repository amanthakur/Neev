"use client";

import { AiSkillTag, Inline } from "@amanthakur/neev";
import { useState } from "react";

export default function AiSkillTagDemo() {
  const [skills, setSkills] = useState(["Search orders", "Read invoices", "Check stock"]);
  return (
    <Inline gap="s" wrap>
      {skills.map((s) => (
        <AiSkillTag key={s} icon={s.startsWith("Search") ? "search" : s.startsWith("Read") ? "doc" : "box"} onRemove={() => setSkills((x) => x.filter((y) => y !== s))}>
          {s}
        </AiSkillTag>
      ))}
      <AiSkillTag icon="globe">Search the web</AiSkillTag>
    </Inline>
  );
}
