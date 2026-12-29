"use client";

import { CardBoard, SuggestedTask, toast } from "@amanthakur/neev";
import { useState } from "react";

const TASKS = [
  { id: "late", reason: "Because 2 parcels are late", task: "Write to the two customers" },
  { id: "stock", reason: "Because indigo sold out twice", task: "Plan the January restock" },
  { id: "price", reason: "Because prices rise on 5 January", task: "Order from Bagru this week" },
  { id: "photo", reason: "Because 6 stoles have no photo", task: "List what needs photographing" },
];

export default function CardBoardDemo() {
  const [order, setOrder] = useState(TASKS.map((t) => t.id));
  return (
    <CardBoard
      className="demo-wide"
      label="Things to start on"
      onReorder={setOrder}
      cards={order.map((id) => {
        const t = TASKS.find((x) => x.id === id)!;
        return { id, label: t.task, content: <SuggestedTask reason={t.reason} task={t.task} onStart={() => toast(`Started: ${t.task}`)} /> };
      })}
    />
  );
}
