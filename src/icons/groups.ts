/* Every icon, sorted into groups: for icon pickers and the docs. It brings in the whole set, so import it only where you
   show the whole set. */
import type { IconGlyph, IconSource } from "../lib/icons.tsx";
import * as arrows from "./arrows.ts";
import * as layout from "./layout.ts";
import * as files from "./files.ts";
import * as editing from "./editing.ts";
import * as ai from "./ai.ts";
import * as chat from "./chat.ts";
import * as people from "./people.ts";
import * as media from "./media.ts";
import * as shop from "./shop.ts";
import * as charts from "./charts.ts";
import * as time from "./time.ts";
import * as security from "./security.ts";
import * as devices from "./devices.ts";
import * as travel from "./travel.ts";
import * as nature from "./nature.ts";
import * as everyday from "./everyday.ts";
import * as india from "./india.ts";

export type IconGroup = { id: string; label: string; icons: IconSource[] };

const all = (group: Record<string, IconGlyph>) => Object.values(group).sort((a, b) => a.name.localeCompare(b.name));

export const iconGroups: IconGroup[] = [
  { id: "arrows", label: "Arrows", icons: ["chevron-down", "chevron-up", "chevron-left", "chevron-right", "chevrons-up-down", "arrow-up", "arrow-down", "arrow-right", "arrow-up-right", "arrow-down-right", "undo", "refresh", "maximize", "logout", ...all(arrows)] },
  { id: "layout", label: "Layout and shapes", icons: ["plus", "minus", "close", "check", "more", "menu", "panel", "grid", "list", "table", "grip", "filter", "sliders", "layers", "settings", ...all(layout)] },
  { id: "files", label: "Files", icons: ["doc", "folder", "paperclip", "upload", "download", "trash", "book", "printer", ...all(files)] },
  { id: "editing", label: "Editing and text", icons: ["pen", "edit", "copy", "link", ...all(editing)] },
  { id: "ai", label: "AI and agents", icons: ["spark", "arch", "bot", "tool", "loader", "zap", ...all(ai)] },
  { id: "chat", label: "Chat and mail", icons: ["chat", "new-chat", "mail", "send", "inbox", "bell", "phone", "phone-off", "thumb-up", "thumb-down", "help", ...all(chat)] },
  { id: "people", label: "People and work", icons: ["user", "users", ...all(people)] },
  { id: "media", label: "Voice and media", icons: ["play", "pause", "stop", "mic", "mic-off", "speaker", "image", "eye", "eye-off", "palette", ...all(media)] },
  { id: "shop", label: "Shop and money", icons: ["bag", "box", "tag", "credit", "rupee", "star", ...all(shop)] },
  { id: "charts", label: "Charts and data", icons: ["chart", "trending-up", "trending-down", ...all(charts)] },
  { id: "time", label: "Time", icons: ["calendar", "clock", ...all(time)] },
  { id: "security", label: "Security", icons: ["lock", "info", "alert", "alert-circle", "check-circle", "x-circle", "life-buoy", ...all(security)] },
  { id: "devices", label: "Devices and code", icons: ["code", "keyboard", "cloud", "plug", "search", ...all(devices)] },
  { id: "travel", label: "Travel and maps", icons: ["location", "globe", "flag", ...all(travel)] },
  { id: "nature", label: "Weather and nature", icons: ["sun", "moon", "auto", "cloud-sun", "cloud-rain", "snow", "wind", "droplet", ...all(nature)] },
  { id: "everyday", label: "Home, food and health", icons: ["home", ...all(everyday)] },
  { id: "india", label: "India and craft", icons: [...all(india)] },
];
