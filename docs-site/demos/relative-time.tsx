"use client";

import { RelativeTime, Text } from "@amanthakur/neev";

const now = Date.now();
const H = 3_600_000;

export default function RelativeTimeDemo() {
  return (
    <div className="demo-stack">
      <Text>
        Shipped <RelativeTime date={now - 40 * 60_000} />
      </Text>
      <Text>
        Paid <RelativeTime date={now - 26 * H} />
      </Text>
      <Text>
        Arrives <RelativeTime date={now + 3 * 24 * H} />
      </Text>
      <Text>
        Created <RelativeTime date={now - 40 * 24 * H} switchAfterDays={7} /> (a date after a week)
      </Text>
    </div>
  );
}
