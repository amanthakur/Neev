import type { Metadata } from "next";
import { NeevLabs } from "./neev-labs";

export const metadata: Metadata = {
  title: "Example sign in: Neev Labs",
  description: "A developer-facing AI sign in built with Neev: providers first, the full sign-in flow, and a diagram of agents and models joining up.",
};

export default function NeevLabsPage() {
  return <NeevLabs />;
}
