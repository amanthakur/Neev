"use client";

import { Text, Truncate } from "@amanthakur/neev";

const branch = "feature/block-print-catalogue-with-new-indigo-dabu-range";

export default function TruncateDemo() {
  return (
    <div className="demo-stack">
      <Truncate title={branch} maxWidth={240}>
        {branch}
      </Truncate>
      <Text>
        Merged <Truncate inline title={branch} maxWidth="10rem">{branch}</Truncate> into main.
      </Text>
      <Truncate title="A long note" lines={2} maxWidth={320}>
        The customer asked us to pack the quilt and the cushion covers in one box, with a handwritten card, because it is a wedding gift and arrives on the day.
      </Truncate>
    </div>
  );
}
