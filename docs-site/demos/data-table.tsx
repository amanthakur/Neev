"use client";

import { Button, DataTable, Lozenge, type Column } from "@amanthakur/neev";

type Product = { sku: string; name: string; stock: number; price: number; status: "Active" | "Low" | "Sold out" };

const products: Product[] = [
  { sku: "BS-01", name: "Indigo dabu bedsheet", stock: 42, price: 3200, status: "Active" },
  { sku: "TR-04", name: "Sanganeri table runner", stock: 8, price: 1450, status: "Low" },
  { sku: "CC-02", name: "Bagru cushion covers", stock: 25, price: 2400, status: "Active" },
  { sku: "KQ-01", name: "Kantha quilt", stock: 0, price: 6800, status: "Sold out" },
  { sku: "ST-07", name: "Hand-printed stole", stock: 61, price: 1200, status: "Active" },
  { sku: "NP-06", name: "Ajrakh napkins", stock: 5, price: 980, status: "Low" },
  { sku: "KF-03", name: "Block-print kurta fabric", stock: 33, price: 1850, status: "Active" },
];

const tone = { Active: "success", Low: "warning", "Sold out": "danger" } as const;

const columns: Column<Product>[] = [
  { key: "name", header: "Product", sortable: true },
  { key: "status", header: "Status", cell: (p) => <Lozenge tone={tone[p.status]}>{p.status}</Lozenge> },
  { key: "stock", header: "In stock", sortable: true, align: "end" },
  { key: "price", header: "Price", sortable: true, align: "end", cell: (p) => <span className="mono">₹{p.price.toLocaleString("en-IN")}</span> },
];

export default function DataTableDemo() {
  return <DataTable className="demo-wide" label="Products" columns={columns} data={products} rowKey={(p) => p.sku} pageSize={5} pageSizes={[5, 10]} searchPlaceholder="Search products" selectable rowLabel={(p) => p.name} bulkActions={(keys, clear) => <Button size="sm" onClick={clear}>Hide {keys.length} from shop</Button>} />;
}
