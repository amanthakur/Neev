"use client";

import { useState } from "react";
import { DataGrid, Text } from "@amanthakur/neev";

type Item = { id: string; item: string; colour: string; stock: number; price: number };

export default function DataGridDemo() {
  const [rows, setRows] = useState<Item[]>([
    { id: "1", item: "Kantha quilt", colour: "Indigo", stock: 4, price: 6800 },
    { id: "2", item: "Dabu bedsheet", colour: "Indigo", stock: 42, price: 3200 },
    { id: "3", item: "Table runner", colour: "Madder red", stock: 8, price: 1450 },
    { id: "4", item: "Cotton stole", colour: "Turmeric", stock: 61, price: 1200 },
  ]);
  const number = (v: string) => (v.trim() !== "" && Number.isFinite(Number(v)) && Number(v) >= 0 ? undefined : "Enter a number, 0 or more.");
  return (
    <div className="demo-wide demo-stack">
      <DataGrid
        label="Stock"
        rows={rows}
        onRowsChange={setRows}
        columns={[
          { key: "item", label: "Item", editable: true, validate: (v) => (v.trim() ? undefined : "An item needs a name.") },
          { key: "colour", label: "Colour", type: "select", options: ["Indigo", "Madder red", "Turmeric", "Natural"], editable: true },
          { key: "stock", label: "In stock", type: "number", align: "end", editable: true, validate: number },
          { key: "price", label: "Price", type: "number", align: "end", editable: true, validate: number, format: (v) => `₹${Number(v).toLocaleString("en-IN")}` },
        ]}
      />
      <Text tone="muted">Click a cell and type, or press Enter. Enter saves and moves down; Escape cancels.</Text>
    </div>
  );
}
