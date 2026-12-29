"use client";

import { SectionMessage, Stack } from "@amanthakur/neev";

export default function SectionMessageDemo() {
  return (
    <Stack gap="m" className="demo-wide">
      <SectionMessage tone="warning" title="3 products are out of stock" actions={[{ label: "Restock now", onClick: () => {} }, { label: "See products", href: "#stock" }]}>
        They are hidden from the shop until you add stock.
      </SectionMessage>
      <SectionMessage tone="success" title="214 orders imported">Every order from the old shop is here, with its customer and status.</SectionMessage>
      <SectionMessage tone="discovery" title="Try bulk printing" onDismiss={() => {}}>
        Select several orders and print all their labels at once.
      </SectionMessage>
      <SectionMessage tone="danger" title="We couldn’t reach the courier">Tracking may be out of date. We’ll try again in 10 minutes.</SectionMessage>
    </Stack>
  );
}
