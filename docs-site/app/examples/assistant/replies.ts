import type { MockReply } from "@amanthakur/neev";

// Scripted answers, so the example works without a model. A real app passes its own responder.
export const replies: { match: RegExp; reply: MockReply }[] = [
  {
    match: /sales|december|going/i,
    reply: {
      status: ["Reading December orders", "Comparing with November"],
      steps: [
        { id: "orders", label: "Read 214 December orders" },
        { id: "nov", label: "Compared with 181 November orders" },
        { id: "stock", label: "Checked stock at the Bagru studio" },
      ],
      reasoning:
        "Revenue is the clearest measure, so start there. Then split by product line, because the owner cares about which prints to restock. Finally check stock against the sales rate.",
      text: `December is **18% ahead** of November so far: ₹4,82,300 from 214 orders [1].

| Line | Orders | Change |
| --- | ---: | ---: |
| Indigo dabu quilts | 62 | +31% |
| Kantha throws | 48 | +12% |
| Block-print table linen | 104 | +9% |

Quilts are selling fastest and only **6 are left**, about nine days of sales. The next batch of 40 leaves Bagru on Friday [2], so you may run out for a day or two.`,
      sources: [
        { id: "1", title: "December sales report", meta: "1–14 December" },
        { id: "2", title: "Bagru dye house schedule", meta: "Batch 48", excerpt: "Batch 48: 40 dabu quilts, dispatch Friday 19 December.", highlight: "dispatch Friday 19 December" },
      ],
    },
  },
  {
    match: /description|write|copy/i,
    reply: {
      status: ["Reading the product notes"],
      text: `Here is a description for the **Indigo dabu quilt**:

> Printed by hand in Bagru with a mud-resist called *dabu*, then dipped in indigo three times. Each quilt has small breaks in the pattern where the mud cracked, so no two are the same.
>
> 100% cotton, filled with cotton batting. 90 × 108 inches.

I kept it under 60 words, like your other listings. Want a version for Instagram?`,
    },
  },
  {
    match: /csv|low|stock|running/i,
    reply: {
      status: ["Checking stock levels"],
      steps: [{ id: "stock", label: "Read stock for 38 products" }],
      text: `Three products are below their reorder level. Here they are as CSV, ready for the dye house:

\`\`\`csv
sku,product,in_stock,reorder_at
IL-Q-014,Indigo dabu quilt,6,10
IL-T-022,Kantha throw (rust),4,8
IL-N-031,Hand-block napkins set of 6,9,12
\`\`\``,
    },
  },
  {
    match: /renew|agreement|contract|bagru/i,
    reply: {
      status: ["Searching your documents", "Reading the dye house agreement"],
      steps: [
        { id: "search", label: "Found 2 documents about Bagru" },
        { id: "read", label: "Read the dye house agreement, 6 pages" },
      ],
      text: `The agreement renews by itself on **1 March 2027** [1]. To change the terms, give notice by **31 December** — 60 days before [1].

Prices can rise by up to 8% at renewal [2]. Last year they rose 5%.`,
      sources: [
        { id: "1", title: "Bagru dye house agreement", meta: "Clause 9.2, page 4", excerpt: "This agreement renews each year on 1 March unless either side gives 60 days’ written notice.", highlight: "renews each year on 1 March" },
        { id: "2", title: "Bagru dye house agreement", meta: "Clause 6.1, page 3", excerpt: "Rates may be revised at renewal by no more than 8%.", highlight: "no more than 8%" },
      ],
    },
  },
];

export const fallback: MockReply = {
  text: "This example has scripted answers about sales, stock, product descriptions and the Bagru agreement. Try one of those, or connect your own model with a responder.",
};
