import type { Metadata } from "next";
import { NotificationSettings } from "./notification-settings";

export const metadata: Metadata = { title: "Example notification settings", description: "Notification settings built with Neev: events by channel, where each channel delivers, digests, quiet hours and sound." };

export default function NotificationSettingsPage() {
  return <NotificationSettings />;
}
