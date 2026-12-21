import type { Metadata } from "next";
import { NeevBooks } from "./neev-books";

export const metadata: Metadata = {
  title: "Example sign in: Neev Books",
  description: "A sign in for a simple business app, with no AI, built with Neev: the full flow beside a panel that shows what the app does.",
};

export default function NeevBooksPage() {
  return <NeevBooks />;
}
