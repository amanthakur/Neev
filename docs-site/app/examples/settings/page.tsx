import type { Metadata } from "next";
import { Settings } from "./settings";

export const metadata: Metadata = { title: "Example settings", description: "A settings page built with Neev: section headers, label-beside-field rows, an uploader and switches." };

export default function SettingsPage() {
  return <Settings />;
}
