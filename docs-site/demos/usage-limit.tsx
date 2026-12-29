"use client";

import { Button, UsageLimit } from "@amanthakur/neev";

export default function UsageLimitDemo() {
  return (
    <div className="demo-wide demo-stack">
      <UsageLimit label="AI messages today" used={18} limit={50} resets="at midnight" />
      <UsageLimit label="AI messages today" used={44} limit={50} resets="at midnight" action={<Button size="xs">Get more</Button>} />
      <UsageLimit label="Image credits" used={40} limit={40} resets="on 1 January" action={<Button size="xs">Upgrade</Button>} />
      <UsageLimit label="Files" used={18.4} limit={50} format={(n) => `${n} GB`} appearance="inline" />
    </div>
  );
}
