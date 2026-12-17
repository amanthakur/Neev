import type { Metadata } from "next";
import { Team } from "./team";

export const metadata: Metadata = { title: "Example team members", description: "A team page built with Neev: search, filter, roles, invites and removing people safely." };

export default function TeamPage() {
  return <Team />;
}
