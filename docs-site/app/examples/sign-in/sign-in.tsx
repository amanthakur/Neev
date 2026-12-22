"use client";

// Example sign in. The form and all its steps live in ../_auth; the right side is a piece of the
// product. Nothing is sent anywhere.
import { NeevMark } from "@/components/neev-mark";
import { LineChart, Table } from "neev";
import { AuthFlow } from "../_auth/flow";
import { AuthFrame } from "../_auth/frame";
import { daily, rupees } from "../dashboard/data";
import "./sign-in.css";

const SUPPLIERS = [
  ["Bagru dye house", "12 January", "₹92,000"],
  ["Kesari Colours", "9 January", "₹98,000"],
  ["Sanganer Prints", "20 January", "₹1,00,800"],
];

function Product() {
  return (
    <div className="af__sheet">
      <p className="af__you">How much indigo should I order for January?</p>
      <h2>Order 40 bedsheets, by 5 January</h2>
      <p className="af__say">Indigo dabu sold out twice this month. Forty covers six weeks at the current rate, and Bagru raises its prices on the 5th.</p>
      <LineChart
        data={daily}
        x="day"
        series={[{ key: "december", label: "December" }, { key: "november", label: "November", color: "var(--nv-chart-rest)" }]}
        title="Sales each day, December against November"
        hideCaption hideLegend hideAxis area
        ticks={["1 Dec", "15", "31 Dec"]}
        format={rupees}
        height={170}
      />
      <Table label="Suppliers">
        <thead>
          <tr>
            <th scope="col">Supplier</th>
            <th scope="col">Arrives</th>
            <th scope="col">40 pieces</th>
          </tr>
        </thead>
        <tbody>
          {SUPPLIERS.map(([name, when, total]) => (
            <tr key={name}>
              <td>{name}</td>
              <td>{when}</td>
              <td>{total}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

export function SignIn() {
  return (
    <AuthFrame product="Neev" mark={<NeevMark />} artLabel="What Neev looks like inside" art={<Product />}>
      <AuthFlow product="Neev" providers={["Google"]} providersFirst passkey signIn={{ title: "Welcome back", lead: "Sign in to your studio." }} doneLabel="Open the overview" />
    </AuthFrame>
  );
}
