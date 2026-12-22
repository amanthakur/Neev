import type { Metadata } from "next";
import { AssistantHome } from "./assistant-home";

export const metadata: Metadata = {
  title: "Example assistant home",
  description: "The first screen of the day: what needs a decision, what the agents finished, and a place to ask.",
};

export default function AssistantHomePage() {
  return <AssistantHome />;
}
