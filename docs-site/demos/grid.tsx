"use client";

import { Grid, StatCard } from "@amanthakur/neev";

export default function GridDemo() {
  return (
    <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap="l" className="demo-wide">
      <StatCard label="Revenue" value="₹4,82,300" />
      <StatCard label="Orders" value="1,204" />
      <StatCard label="Refund rate" value="1.8%" />
    </Grid>
  );
}
