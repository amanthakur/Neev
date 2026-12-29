"use client";

import { Skeleton } from "@amanthakur/neev";

export default function SkeletonDemo() {
  return (
    <div className="demo-skeleton" role="status" aria-busy="true" aria-label="Loading customer">
      <Skeleton style={{ width: 48, height: 48, borderRadius: "50%" }} />
      <div>
        <Skeleton style={{ height: 16, width: "75%" }} />
        <Skeleton style={{ height: 16, width: "50%" }} />
      </div>
    </div>
  );
}
