"use client";

import { useState } from "react";
import { Rating, Text } from "@amanthakur/neev";

export default function RatingDemo() {
  const [v, setV] = useState(0);
  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Rating label="Kantha quilt rating" value={4.5} readOnly />
        <Text tone="muted">4.5 from 128 reviews</Text>
      </div>
      <Rating label="Rate your order" value={v} onChange={setV} size="lg" />
      <Text tone="muted">{v ? `You gave ${v} of 5.` : "Choose a star."}</Text>
    </div>
  );
}
