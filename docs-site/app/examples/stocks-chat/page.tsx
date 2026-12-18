import type { Metadata } from "next";
import { StocksChat } from "./stocks-chat";

export const metadata: Metadata = { title: "Example stocks chat", description: "An AI chat about shares, built with Neev: the question types itself, the agent thinks, the answer arrives with charts that draw in and sources." };

export default function StocksChatPage() {
  return <StocksChat />;
}
