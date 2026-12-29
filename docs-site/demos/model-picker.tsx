"use client";

import { useState } from "react";
import { ModelPicker, Text } from "@amanthakur/neev";

export default function ModelPickerDemo() {
  const [model, setModel] = useState("fast");
  return (
    <div className="demo-stack">
      <ModelPicker
        value={model}
        onChange={setModel}
        models={[
          { id: "fast", label: "Neev Fast", description: "Quick answers for everyday questions" },
          { id: "deep", label: "Neev Deep", description: "Thinks first. Better for numbers and plans", badge: "Slower" },
          { id: "image", label: "Neev Image", description: "Makes product photos and banners", disabled: true },
        ]}
      />
      <Text tone="muted">Next message uses {model === "fast" ? "Neev Fast" : "Neev Deep"}.</Text>
    </div>
  );
}
