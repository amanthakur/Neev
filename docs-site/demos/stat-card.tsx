"use client";

import { StatCard, StatRow } from "@amanthakur/neev";

export default function StatCardDemo() {
  return (
    <div className="demo-stats">
      <StatCard plain size="hero" label="Revenue so far" value="₹4,82,300" note={<><b>₹37,400 more</b> than this point in November</>} />
      <StatRow aria-label="Key figures">
        <StatCard plain label="Orders" value="1,204" note="71 more than November" />
        <StatCard plain label="Average order" value="₹401" note="Up from ₹393" />
        <StatCard plain label="Refunds" value="1.8%" note="Up from 1.2%" />
      </StatRow>
      <div className="demo-grid-3">
        <StatCard label="Revenue" value="₹4,82,300" change={8.4} changeLabel="vs November" trend={[312, 298, 356, 341, 389, 402, 455, 482]} />
        <StatCard label="Refund rate" value="1.8%" change={0.6} goodWhen="down" changeLabel="vs November" />
        <StatCard label="Time to ship" value="1.4 days" loading />
      </div>
    </div>
  );
}
