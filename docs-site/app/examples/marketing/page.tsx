import type { Metadata } from "next";
import { Marketing } from "./marketing";

export const metadata: Metadata = { title: "Example marketing dashboard", description: "A marketing dashboard built with Neev: funnel, devices, top pages, spend against sign-ups and a weekly activity heatmap." };

export default function MarketingPage() {
  return <Marketing />;
}
