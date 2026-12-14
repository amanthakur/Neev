import { pages } from "./content";

export const REPO = "https://github.com/amanthakur/Neev";

export const nav = [
  {
    label: "Get started",
    links: [
      { href: "/", label: "Introduction" },
      { href: "/docs/installation/", label: "Installation" },
      { href: "/docs/tokens/", label: "Tokens" },
      { href: "/docs/principles/", label: "Principles" },
    ],
  },
  { label: "Basic", links: pages.filter((p) => p.group === "Basic").map((p) => ({ href: `/docs/${p.slug}/`, label: p.title })) },
  { label: "Dashboard", links: pages.filter((p) => p.group === "Dashboard").map((p) => ({ href: `/docs/${p.slug}/`, label: p.title })) },
  {
    label: "AI",
    links: [{ href: "/docs/ai/", label: "Designing for AI" }, ...pages.filter((p) => p.group === "AI").map((p) => ({ href: `/docs/${p.slug}/`, label: p.title }))],
  },
  {
    label: "Examples",
    links: [
      { href: "/examples/dashboard/", label: "Dashboard" },
      { href: "/examples/assistant/", label: "AI assistant" },
    ],
  },
];
