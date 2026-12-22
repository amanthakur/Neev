/* Chat and mail. Drawn for Neev on the same 24px grid and line as src/lib/icons.tsx. */
import type { IconGlyph } from "../lib/icons.tsx";

export const chatDots: IconGlyph = { name: "chat-dots", svg: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-5 3.5V17a2.5 2.5 0 0 1-1-2zM8.5 10.5v.01M12 10.5v.01M15.5 10.5v.01"/>' };
export const chatCheck: IconGlyph = { name: "chat-check", svg: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-5 3.5V17a2.5 2.5 0 0 1-1-2zM9.2 10.84l2.1 2.1 3.5 -4.2"/>' };
export const chatX: IconGlyph = { name: "chat-x", svg: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-5 3.5V17a2.5 2.5 0 0 1-1-2zM9.8 8.3l4.4 4.4M14.2 8.3l-4.4 4.4"/>' };
export const chatQuestion: IconGlyph = { name: "chat-question", svg: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-5 3.5V17a2.5 2.5 0 0 1-1-2zM10.2 8.8a1.9 1.9 0 1 1 2.6 1.8c-.6.3-.8.6-.8 1.2M12 13.9v.01"/>' };
export const chatHeart: IconGlyph = { name: "chat-heart", svg: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-5 3.5V17a2.5 2.5 0 0 1-1-2zM12 14s-3.5-2-3.5-4.3A1.9 1.9 0 0 1 12 8.6a1.9 1.9 0 0 1 3.5 1.1C15.5 12 12 14 12 14z"/>' };
export const chats: IconGlyph = { name: "chats", svg: '<path d="M15.5 8V6a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v5a2 2 0 0 0 1 1.7V16l2-1.5M11 8h7.5a2 2 0 0 1 2 2v5.5a2 2 0 0 1-1 1.7v3.3l-4.2-3H11a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z"/>' };
export const mailOpen: IconGlyph = { name: "mail-open", svg: '<path d="M3 10l9-6.5 9 6.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18zM3.5 10.5L12 16l8.5-5.5"/>' };
export const mailPlus: IconGlyph = { name: "mail-plus", svg: '<path d="M21 11.5V8a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h6M4 7.5l8 6 8-6M15 17.5h6M18 14.5v6"/>' };
export const mailCheck: IconGlyph = { name: "mail-check", svg: '<path d="M21 11.5V8a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h6M4 7.5l8 6 8-6M15 17.65l2.25 2.25 3.75 -4.5"/>' };
export const mailX: IconGlyph = { name: "mail-x", svg: '<path d="M21 11.5V8a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h6M4 7.5l8 6 8-6M15.7 15.2l4.6 4.6M20.3 15.2l-4.6 4.6"/>' };
export const phoneCall: IconGlyph = { name: "phone-call", svg: '<path d="M7 3.5h2.5l1.5 4-2 1.5a10 10 0 0 0 6 6l1.5-2 4 1.5V17a3 3 0 0 1-3 3A15 15 0 0 1 4 7a3 3 0 0 1 3-3.5zM14 4a6 6 0 0 1 6 6M14 7.5a2.5 2.5 0 0 1 2.5 2.5"/>' };
export const phoneIncoming: IconGlyph = { name: "phone-incoming", svg: '<path d="M7 3.5h2.5l1.5 4-2 1.5a10 10 0 0 0 6 6l1.5-2 4 1.5V17a3 3 0 0 1-3 3A15 15 0 0 1 4 7a3 3 0 0 1 3-3.5zM20 4l-5.5 5.5M14.5 5v4.5H19"/>' };
export const phoneOutgoing: IconGlyph = { name: "phone-outgoing", svg: '<path d="M7 3.5h2.5l1.5 4-2 1.5a10 10 0 0 0 6 6l1.5-2 4 1.5V17a3 3 0 0 1-3 3A15 15 0 0 1 4 7a3 3 0 0 1 3-3.5zM14.5 9.5L20 4M15.5 4H20v4.5"/>' };
export const phoneMissed: IconGlyph = { name: "phone-missed", svg: '<path d="M7 3.5h2.5l1.5 4-2 1.5a10 10 0 0 0 6 6l1.5-2 4 1.5V17a3 3 0 0 1-3 3A15 15 0 0 1 4 7a3 3 0 0 1 3-3.5zM14.8 4.2l5 5M19.8 4.2l-5 5"/>' };
export const bellOff: IconGlyph = { name: "bell-off", svg: '<path d="M8.2 6.3A6 6 0 0 1 18 11v3.5M6 9.7V16l-1.5 2.5h14M10 21h4M4 4l16 16"/>' };
export const bellRing: IconGlyph = { name: "bell-ring", svg: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2.5h-15zM10 21h4M3 8.5A9 9 0 0 1 5 4M21 8.5A9 9 0 0 0 19 4"/>' };
export const megaphone: IconGlyph = { name: "megaphone", svg: '<path d="M4 10v4a1.5 1.5 0 0 0 1.5 1.5H8l10 4v-15l-10 4H5.5A1.5 1.5 0 0 0 4 10zM8 8.5v7M8.5 15.5l1 5H12l-.7-3.7M20.5 10.5v3"/>' };
export const broadcast: IconGlyph = { name: "broadcast", svg: '<circle cx="12" cy="12" r="2"/><path d="M8.1 15.9a5.5 5.5 0 0 1 0-7.8M15.9 8.1a5.5 5.5 0 0 1 0 7.8M5.3 18.7a9.5 9.5 0 0 1 0-13.4M18.7 5.3a9.5 9.5 0 0 1 0 13.4"/>' };
export const rss: IconGlyph = { name: "rss", svg: '<circle cx="6" cy="18" r="1.25" fill="currentColor"/><path d="M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14"/>' };
export const share: IconGlyph = { name: "share", svg: '<path d="M12 15V3.5M8 7.5l4-4 4 4M8 11H6.5a2 2 0 0 0-2 2v5.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V13a2 2 0 0 0-2-2H16"/>' };
export const shareNodes: IconGlyph = { name: "share-nodes", svg: '<circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="M8.7 10.7l6.6-3.9M8.7 13.3l6.6 3.9"/>' };
export const voicemail: IconGlyph = { name: "voicemail", svg: '<circle cx="6.5" cy="11.5" r="3.5"/><circle cx="17.5" cy="11.5" r="3.5"/><path d="M6.5 15h11"/>' };
