"use client";

import { useState } from "react";
import { ColorPicker } from "@amanthakur/neev";

export default function ColorPickerDemo() {
  const [c, setC] = useState("#4f46e5");
  return (
    <ColorPicker
      label="Brand colour"
      value={c}
      onChange={setC}
      swatches={[
        { hex: "#4f46e5", name: "Indigo" },
        { hex: "#1f2a5c", name: "Night indigo" },
        { hex: "#8c2f2b", name: "Madder" },
        { hex: "#c9a227", name: "Turmeric" },
        { hex: "#3f5a3c", name: "Leaf" },
        { hex: "#2e2e2e", name: "Charcoal" },
      ]}
    />
  );
}
