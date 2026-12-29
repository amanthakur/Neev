"use client";

import { Button, Checkbox, Rating, SegmentedControl, StatCard, Switch, useDone } from "@amanthakur/neev";
import { useState } from "react";

const SALES: Record<string, string> = { Day: "₹18,420", Week: "₹1,24,360", Month: "₹4,82,150" };

export function PressDemo() {
  const [saved, markSaved] = useDone();
  const [range, setRange] = useState("Week");
  const [stars, setStars] = useState(4);
  return (
    <div className="demo-stack demo-wide">
      <div className="demo-row" style={{ justifyContent: "flex-start" }}>
        <Button variant="primary" done={saved && "Saved"} onClick={markSaved}>
          Save changes
        </Button>
        <Button icon="download">Export</Button>
        <Button size="icon" icon="bell" aria-label="Notifications" />
        <Button size="icon" icon="refresh" aria-label="Refresh" />
        <Button size="icon" icon="plus" aria-label="Add" />
        <Button size="icon" icon="arrow-up" variant="primary" aria-label="Send" />
      </div>
      <div className="demo-row" style={{ justifyContent: "flex-start" }}>
        <Switch label="Low stock alerts" defaultChecked />
        <Checkbox label="Gift wrap" />
        <Rating label="Your rating" value={stars} onChange={setStars} />
      </div>
      <SegmentedControl label="Period" value={range} onValueChange={setRange} options={Object.keys(SALES).map((v) => ({ value: v, label: v }))} />
      <StatCard plain label="Sales" value={SALES[range]} />
    </div>
  );
}
