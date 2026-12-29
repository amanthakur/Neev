"use client";

import { useState } from "react";
import { Button, NotificationList, Popup, type NotificationItem } from "@amanthakur/neev";

const first: NotificationItem[] = [
  { id: "1", title: "Kabir Mehta asked to change his address", body: "Order NV-4818 hasn’t shipped yet.", time: "8 min ago", unread: true, actor: { name: "Kabir Mehta" } },
  { id: "2", title: "Indigo dabu bedsheets are low", body: "6 left. They sell about 4 a week.", time: "1 h ago", unread: true, icon: "box", tone: "warning" },
  { id: "3", title: "November payout sent", body: "₹4,82,300 reached the studio account.", time: "Yesterday", icon: "rupee", tone: "success" },
];

export default function NotificationListDemo() {
  const [items, setItems] = useState(first);
  const unread = items.filter((n) => n.unread).length;
  const list = (
    <NotificationList
      items={items}
      onOpen={(id) => setItems((all) => all.map((n) => (n.id === id ? { ...n, unread: false } : n)))}
      onMarkAllRead={() => setItems((all) => all.map((n) => ({ ...n, unread: false })))}
      footer={<Button variant="link" onClick={() => setItems(first)}>Reset the example</Button>}
    />
  );
  return (
    <div className="demo-stack">
      <Popup label="Notifications" placement={{ side: "bottom", align: "start" }} trigger={(p) => <Button {...p} icon="bell">{unread ? `Notifications, ${unread} unread` : "Notifications"}</Button>}>
        {list}
      </Popup>
      <div className="demo-card">{list}</div>
    </div>
  );
}
