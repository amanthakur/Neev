import type { Metadata } from "next";
import { AiProfile } from "./ai-profile";

export const metadata: Metadata = { title: "Example AI profile", description: "What the assistant remembers about you, built with Neev: memories you can edit or forget, instructions, tone and data controls." };

export default function AiProfilePage() {
  return <AiProfile />;
}
