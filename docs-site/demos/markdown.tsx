"use client";

import { Markdown } from "@amanthakur/neev";

const answer = `### Restock plan

Order **40 quilts** from Bagru this week [1]. Indigo takes *three dips* to reach the shade customers expect.

1. Confirm the batch with the dye house
2. Photograph the new prints
3. List them on the website

\`\`\`json
{ "product": "dabu-quilt", "quantity": 40 }
\`\`\`

<script>alert("not run")</script> stays as text.`;

export default function MarkdownDemo() {
  return <Markdown sources={[{ id: "1", title: "Bagru dye house schedule" }]}>{answer}</Markdown>;
}
