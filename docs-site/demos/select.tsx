"use client";

import { Label, Select } from "@amanthakur/neev";

export default function SelectDemo() {
  return (
    <div className="demo-field demo-stack">
      <Label htmlFor="channel">Sales channel</Label>
      <Select id="channel" defaultValue="website">
        <optgroup label="Online">
          <option value="website">Website</option>
          <option value="marketplace">Marketplace</option>
        </optgroup>
        <optgroup label="In person">
          <option value="wholesale">Wholesale</option>
          <option value="store">Studio store</option>
        </optgroup>
      </Select>
    </div>
  );
}
