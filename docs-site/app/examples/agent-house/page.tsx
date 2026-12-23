import type { Metadata } from "next";
import { AgentHouse } from "./agent-house";

export const metadata: Metadata = {
  title: "Example agent house",
  description: "A team of AI agents in one house, built with Neev: they talk to each other, carry their reports up to Neev, and Neev decides what happens next.",
};

export default function AgentHousePage() {
  return <AgentHouse />;
}
