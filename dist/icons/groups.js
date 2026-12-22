import * as arrows from "./arrows.js";
import * as layout from "./layout.js";
import * as files from "./files.js";
import * as editing from "./editing.js";
import * as ai from "./ai.js";
import * as chat from "./chat.js";
import * as people from "./people.js";
import * as media from "./media.js";
import * as shop from "./shop.js";
import * as charts from "./charts.js";
import * as time from "./time.js";
import * as security from "./security.js";
import * as devices from "./devices.js";
import * as travel from "./travel.js";
import * as nature from "./nature.js";
import * as everyday from "./everyday.js";
import * as india from "./india.js";
const all = (group) => Object.values(group).sort((a, b) => a.name.localeCompare(b.name));
export const iconGroups = [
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
