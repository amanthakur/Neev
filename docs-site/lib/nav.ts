import { GROUPS, pages } from "./content.ts";

export const REPO = "https://github.com/amanthakur/Neev";

/** Guideline pages that sit outside the component list. */
export const FOUNDATIONS = [
  { slug: "brand", label: "Brand" },
  { slug: "tokens", label: "Tokens" },
  { slug: "colour", label: "Colour" },
  { slug: "typography", label: "Typography" },
  { slug: "spacing", label: "Spacing" },
  { slug: "size", label: "Size" },
  { slug: "elevation", label: "Elevation" },
  { slug: "motion", label: "Motion" },
  { slug: "radius-and-border", label: "Radius and border" },
  { slug: "breakpoints", label: "Grid and breakpoints" },
  { slug: "iconography", label: "Iconography" },
  { slug: "accessibility", label: "Accessibility" },
  { slug: "writing", label: "Writing" },
];

const byGroup = (g: string) => pages.filter((p) => p.group === g).map((p) => ({ href: `/docs/${p.slug}/`, label: p.title }));

export const nav = [
  {
    label: "Get started",
    links: [
      { href: "/", label: "Introduction" },
      { href: "/docs/installation/", label: "Installation" },
      { href: "/docs/principles/", label: "Principles" },
      { href: "/docs/components/", label: "All components" },
    ],
  },
  { label: "Foundations", links: FOUNDATIONS.map((f) => ({ href: `/docs/${f.slug}/`, label: f.label })) },
  ...GROUPS.filter((g) => g !== "AI")
    .map((g) => ({ label: g, links: byGroup(g) }))
    .filter((g) => g.links.length > 0),
  { label: "AI", links: [{ href: "/docs/ai/", label: "Designing for AI" }, ...byGroup("AI")] },
  {
    label: "Examples",
    links: [
      { href: "/examples/dashboard/", label: "Dashboard" },
      { href: "/examples/finance/", label: "Finance dashboard" },
      { href: "/examples/marketing/", label: "Marketing dashboard" },
      { href: "/examples/projects/", label: "Project board" },
      { href: "/examples/neev-ai-native/", label: "Neev-AI-Native" },
      { href: "/examples/calls/", label: "Calls: start" },
      { href: "/examples/one-to-one-call/", label: "Calls: one-to-one" },
      { href: "/examples/group-call/", label: "Calls: group" },
      { href: "/examples/call-notes/", label: "Calls: notes" },
      { href: "/examples/ai-workspace/", label: "AI workspace" },
      { href: "/examples/assistant-home/", label: "Assistant home" },
      { href: "/examples/ai-composer/", label: "AI composer" },
      { href: "/examples/agent-runs/", label: "Agent runs" },
      { href: "/examples/ai-chat/", label: "AI chat" },
      { href: "/examples/chat-starter/", label: "Chat starter" },
      { href: "/examples/stocks-chat/", label: "Stocks chat" },
      { href: "/examples/ai-profile/", label: "AI profile" },
      { href: "/examples/agent-house/", label: "Agent house" },
      { href: "/examples/agent-timeline/", label: "Agent timeline" },
      { href: "/examples/multi-agent/", label: "Multi-agent chat" },
      { href: "/examples/voice-agent/", label: "Voice agent" },
      { href: "/examples/image-generation/", label: "AI image generation" },
      { href: "/examples/agent-builder/", label: "Agent builder" },
      { href: "/examples/assistant/", label: "AI assistant" },
      { href: "/examples/settings/", label: "Settings" },
      { href: "/examples/workspace-settings/", label: "Company settings" },
      { href: "/examples/notification-settings/", label: "Notification settings" },
      { href: "/examples/account/", label: "Account" },
      { href: "/examples/billing/", label: "Billing" },
      { href: "/examples/team/", label: "Team members" },
      { href: "/examples/integrations/", label: "Integrations" },
      { href: "/examples/support/", label: "Help and support" },
      { href: "/examples/sign-in/", label: "Sign in" },
      { href: "/examples/ask-neev/", label: "Sign in: Ask Neev (AI)" },
      { href: "/examples/neev-labs/", label: "Sign in: Neev Labs (AI)" },
      { href: "/examples/sign-up-continue/", label: "Sign up to continue (AI)" },
      { href: "/examples/neev-books/", label: "Sign in: Neev Books" },
      { href: "/examples/page-not-found/", label: "Page not found" },
    ],
  },
];
