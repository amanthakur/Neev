import type { Metadata } from "next";
import { NotFound } from "./missing";

export const metadata: Metadata = { title: "Example page not found", description: "A 404 page built with Neev." };

export default function NotFoundPage() {
  return <NotFound />;
}
