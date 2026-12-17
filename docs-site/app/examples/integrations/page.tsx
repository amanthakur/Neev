import type { Metadata } from "next";
import { Integrations } from "./integrations";

export const metadata: Metadata = { title: "Example integrations", description: "An integrations page built with Neev: connect services and choose what the AI may read." };

export default function IntegrationsPage() {
  return <Integrations />;
}
