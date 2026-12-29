"use client";

import { useState } from "react";
import { Checkbox } from "@amanthakur/neev";

const ITEMS = ["Bedsheets", "Table runners", "Quilts"];

export default function CheckboxDemo() {
  const [picked, setPicked] = useState(["Bedsheets"]);
  const all = picked.length === ITEMS.length;
  return (
    <div className="demo-stack">
      <Checkbox
        label="All categories"
        checked={all}
        indeterminate={!all && picked.length > 0}
        onChange={() => setPicked(all ? [] : ITEMS)}
      />
      <div className="demo-stack demo-indent">
        {ITEMS.map((item) => (
          <Checkbox
            key={item}
            label={item}
            checked={picked.includes(item)}
            onChange={(e) => setPicked((p) => (e.target.checked ? [...p, item] : p.filter((x) => x !== item)))}
          />
        ))}
      </div>
    </div>
  );
}
