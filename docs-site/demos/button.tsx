"use client";

import { Button } from "neev";

export default function ButtonDemo() {
  return (
    <div className="demo-row">
      <Button variant="primary" icon="plus">New report</Button>
      <Button icon="download">Export</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="danger" icon="trash">Delete</Button>
      <Button variant="link">View history</Button>
      <Button variant="primary" loading>Saving</Button>
      <Button size="icon" icon="plus" aria-label="Add" />
    </div>
  );
}
