"use client";

import { Table } from "@amanthakur/neev";

const lines = [
  ["Indigo dabu bedsheet", 2, 6400],
  ["Sanganeri table runner", 3, 4350],
  ["Ajrakh napkins, set of 6", 1, 980],
] as const;

export default function TableDemo() {
  return (
    <Table label="Invoice lines" className="demo-wide">
      <caption>Invoice NV-4821</caption>
      <thead>
        <tr>
          <th scope="col">Item</th>
          <th scope="col" data-align="end">Qty</th>
          <th scope="col" data-align="end">Amount</th>
        </tr>
      </thead>
      <tbody>
        {lines.map(([item, qty, amount]) => (
          <tr key={item}>
            <td>{item}</td>
            <td data-align="end">{qty}</td>
            <td data-align="end" className="mono">₹{amount.toLocaleString("en-IN")}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <td colSpan={2}>Total</td>
          <td data-align="end" className="mono">₹11,730</td>
        </tr>
      </tfoot>
    </Table>
  );
}
