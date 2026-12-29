"use client";

import { ActivityFeed } from "@amanthakur/neev";

export default function ActivityFeedDemo() {
  return (
    <div className="demo-wide">
      <ActivityFeed
        label="Order NV-4818 activity"
        items={[
          { id: "1", actor: { name: "Meera Iyer" }, action: "shipped the order with Delhivery", time: <time dateTime="2026-12-14T10:42">Today, 10:42</time>, unread: true },
          { id: "2", icon: "arch", action: "Ask Neev drafted a reply to Kabir", time: <time dateTime="2026-12-14T08:58">Today, 08:58</time>, content: "“Your address is updated. The order leaves Jaipur tomorrow.”" },
          { id: "3", actor: { name: "Kabir Mehta" }, action: "changed the delivery address", time: <time dateTime="2026-12-13T19:20">Yesterday</time>, content: "From Pune to Kothrud, Pune 411038." },
          { id: "4", icon: "rupee", action: "Payment of ₹6,400 received", time: <time dateTime="2026-12-11">11 Dec</time> },
        ]}
      />
    </div>
  );
}
