import type { Metadata } from "next";
import { AgentRuns } from "./agent-runs";

export const metadata: Metadata = {
  title: "Example agent runs",
  description: "What the agents did, step by step, with the decisions they are waiting for.",
};

export default function AgentRunsPage() {
  return <AgentRuns />;
}
