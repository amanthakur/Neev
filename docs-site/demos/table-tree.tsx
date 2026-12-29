"use client";

import { Lozenge, TableTree } from "@amanthakur/neev";

type Row = { id: string; name: string; stock: number; price?: string; children?: Row[] };

const CATALOGUE: Row[] = [
  {
    id: "quilts",
    name: "Quilts",
    stock: 46,
    children: [
      { id: "dabu", name: "Indigo dabu quilt", stock: 6, price: "₹4,000" },
      { id: "kantha", name: "Kantha quilt", stock: 40, price: "₹5,200" },
    ],
  },
  {
    id: "linen",
    name: "Table linen",
    stock: 184,
    children: [
      {
        id: "napkins",
        name: "Napkins",
        stock: 120,
        children: [
          { id: "n6", name: "Set of 6, indigo", stock: 80, price: "₹900" },
          { id: "n12", name: "Set of 12, madder", stock: 40, price: "₹1,600" },
        ],
      },
      { id: "runner", name: "Table runner", stock: 64, price: "₹1,200" },
    ],
  },
  { id: "gift", name: "Gift cards", stock: 0, price: "From ₹500" },
];

export default function TableTreeDemo() {
  return (
    <div className="demo-wide">
      <TableTree
        label="Catalogue"
        items={CATALOGUE}
        getKey={(r) => r.id}
        getChildren={(r) => r.children}
        defaultExpanded={["quilts"]}
        columns={[
          { key: "name", header: "Product", cell: (r) => r.name },
          { key: "stock", header: "Stock", width: "7rem", align: "end", cell: (r) => (r.stock < 10 && !r.children ? <Lozenge tone="warning">{r.stock} left</Lozenge> : r.stock) },
          { key: "price", header: "Price", width: "8rem", align: "end", cell: (r) => r.price ?? "" },
        ]}
      />
    </div>
  );
}
