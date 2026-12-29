"use client";

import { Tag, TagGroup } from "@amanthakur/neev";
import { useState } from "react";

export default function TagDemo() {
  const [tags, setTags] = useState(["Quilts", "Indigo", "Gift", "Bagru", "Festival"]);
  return (
    <TagGroup label="Product tags">
      <Tag href="#quilts" icon="tag">All quilts</Tag>
      {tags.map((t) => (
        <Tag key={t} tone={t === "Gift" ? "accent" : "neutral"} onRemove={() => setTags((x) => x.filter((y) => y !== t))}>
          {t}
        </Tag>
      ))}
    </TagGroup>
  );
}
