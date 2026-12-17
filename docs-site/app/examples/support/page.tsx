import type { Metadata } from "next";
import { Support } from "./support";

export const metadata: Metadata = { title: "Example help and support", description: "A support page built with Neev: an AI answer from help articles, topics, questions and a contact form." };

export default function SupportPage() {
  return <Support />;
}
