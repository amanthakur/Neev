import type { Metadata } from "next";
import { WorkspaceSettings } from "./workspace-settings";

export const metadata: Metadata = { title: "Example workspace settings", description: "Company, team and notification settings built with Neev, plus the same settings in a modal." };

export default function WorkspaceSettingsPage() {
  return <WorkspaceSettings />;
}
