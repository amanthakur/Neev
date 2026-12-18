import type { Metadata } from "next";
import { Finance } from "./finance";

export const metadata: Metadata = { title: "Example finance dashboard", description: "A finance dashboard built with Neev: cash flow, where the money went, invoices by stage and an AI summary." };

export default function FinancePage() {
  return <Finance />;
}
