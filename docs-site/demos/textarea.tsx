"use client";

import { Label, Textarea } from "@amanthakur/neev";

export default function TextareaDemo() {
  return (
    <div className="demo-field demo-stack">
      <Label htmlFor="note">Note for the packer</Label>
      <Textarea id="note" placeholder="Wrap the quilt in tissue first." />
    </div>
  );
}
