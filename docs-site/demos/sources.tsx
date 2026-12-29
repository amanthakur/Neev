"use client";

import { SourceList } from "@amanthakur/neev";

export default function SourcesDemo() {
  return (
    <SourceList
      sources={[
        { id: "1", title: "Bagru dye house agreement", meta: "Clause 9.2, page 4", excerpt: "This agreement renews each year on 1 March unless either side gives 60 days’ notice.", highlight: "renews each year on 1 March" },
        { id: "2", title: "Natural dye guide", url: "https://example.com/natural-dyes", meta: "example.com" },
      ]}
    />
  );
}
