import type { Metadata } from "next";
import { Billing } from "./billing";

export const metadata: Metadata = { title: "Example billing", description: "A billing page built with Neev: plan, AI usage, plans to switch to and invoices." };

export default function BillingPage() {
  return <Billing />;
}
