<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/neev-dark.png" />
    <img alt="Neev" src=".github/assets/neev-light.png" width="235" height="60" />
  </picture>
</h1>

A free, open-source design system for AI-native work apps, written from scratch in React. About 140 components,
foundations and AI patterns with full guidelines. Install it from GitHub, import what you need, and change anything
with CSS.

Neev is Hindi for foundation. It grew out of the design system behind
[Aman’s portfolio](https://www.amanux.online/design-system/): white pages, thin lines and one typeface, with
black for the main action and one purple for the thing to follow.

**Docs and live examples: https://amanthakur.github.io/Neev/**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/dashboard-dark.jpg" />
  <img alt="The Neev example dashboard: one large revenue figure, a line chart of December against November, four smaller figures and a list of orders." src=".github/assets/dashboard-light.jpg" />
</picture>

## Quick start

```bash
npm install github:amanthakur/Neev
```

Other package managers: `pnpm add github:amanthakur/Neev`, `yarn add @amanthakur/neev@github:amanthakur/Neev`,
`bun add github:amanthakur/Neev`. To stay on one version, add a
[tag](https://github.com/amanthakur/Neev/tags) or a commit after a hash, like `github:amanthakur/Neev#90d79c8`. The package is
called `@amanthakur/neev`; `neev` on npm is somebody else's project.

Import the styles once, then use any component:

```tsx
import "@amanthakur/neev/styles.css";
import { Button, StatCard } from "@amanthakur/neev";

export default function Page() {
  return (
    <>
      <StatCard plain size="hero" label="Revenue" value="₹4,82,300" change={8.4} changeLabel="vs November" />
      <Button variant="primary">New report</Button>
    </>
  );
}
```

In Next.js, put the import and the theme in your root layout:

```tsx
import { ThemeProvider, ThemeScript } from "@amanthakur/neev";
import "@amanthakur/neev/styles.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
```

## What is in it

| Group | Components |
| --- | --- |
| Foundations | Tokens for colour, type (7 headings, 3 body sizes, metrics, code), spacing (2–80px and negatives), five control sizes (24–52px), radius, borders, elevation surfaces, shadows, layers, motion and breakpoints, with a guideline page for each |
| Primitives | Box, Stack, Inline, Flex, Grid and GridItem, Bleed, Text, Heading, MetricText, Pressable, Link, FocusRing, VisuallyHidden, Portal, Show and Hide, useBreakpoint, useMediaQuery |
| Forms and inputs | Button (5 sizes), ButtonGroup, SegmentedControl, CopyButton, Input, Textarea, Select, Combobox (search, groups, multi-select), Checkbox, RadioGroup, Switch, Range, Calendar, DatePicker, TimePicker, DateTimePicker, InlineEdit, CodeInput, Rating, FileUploader, FilterBar, SelectPanel, TokenInput, FormLayout and Field, ThemeToggle, NumberField, SearchField, ColorPicker, ChipGroup, CloseButton, SocialButton, NotificationMatrix, PasswordInput, PasswordStrength, ResendCode |
| Images and icons | Avatar, AvatarGroup, Image, Tile, ObjectIcon, FeaturedIcon, Icon (505 icons: 105 by name, 400 from `@amanthakur/neev/icons`) |
| Labels | Badge (dot, avatar, removable), BadgeGroup, CounterLabel, KeybindingHint, Lozenge, Tag and TagGroup, DateLabel |
| Layout | SidebarLayout, TopBar, Page, PageHeader, SectionHeader, Panel, Card, Divider, Details (accordion), ActionBar, Carousel |
| Loading and status | Spinner, Skeleton, ProgressBar, ProgressCircle, Gauge, ProgressDots, ProgressTracker, Meter |
| Messages | Banner, SectionMessage, InlineMessage, Toast (also as flags), NotificationList, EmptyState |
| Navigation | Breadcrumbs, Pagination, Tabs, Menu (MenuGroup, MenuSection, MenuItem), TreeView, ActionList, NavList, UnderlineNav |
| Overlays | Dialog (5 sizes, warning and danger), SettingsModal, Drawer, Popup, InlineDialog, DropdownMenu, ContextMenu, CommandMenu (⌘K), ConfirmationDialog and useConfirm, Tooltip, Spotlight tour |
| Text and data | DataTable (search, sort, pages, row selection, bulk actions), Table, TableTree, SortableList, StatCard, LineChart, BarChart, DonutChart, ActivityFeed, RelativeTime, Truncate, Code, CodeBlock, Comment, AreaChart, ComboChart, ScatterChart, RadarChart, BarList, FunnelChart, Heatmap, SankeyChart, RadialBarChart, StageBars, EventCalendar, DataGrid (edit in place) |
| AI | Chatbot, AssistantChat, ChatThread, Message, ChatComposer, useChat, Markdown, SourceList, Citation, ApprovalCard, Confidence, PromptSuggestions, AiMark, AiLabel, AiStatus, Reasoning, AgentSteps, GeneratingBorder, AiButton, AiSkillTag, AiSuggestion, AiRules and AiRulePanel, generative UI in messages (MessagePart), ThinkingTrace, AgentProgress, AgentTaskList, ToolCall, WebSearch, Questionnaire, AttachmentTray, WorkingIndicator, PromptLibrary, slash commands, UsageLimit, AgentBuilder, WeatherCard, StockCard, PlacesCard, ComposerPanel, ComposerTool, ModelPicker, VoiceOrb, Waveform, AudioMessage, VoiceRecorder, PushToTalk, AgentAvatar and AgentAvatarGroup, AgentCreator, AgentLimitsCard, AgentThinking, useStepRunner, StockCompareCard, Watchlist, MarketSummary |
| Example pages | Dashboard, Finance dashboard, Marketing dashboard, Project board, AI chat, Chat starter, AI profile, Agent house, Agent timeline, Multi-agent chat, AI image generation, Agent builder, AI assistant, Settings, Workspace settings (company, team, notifications), Billing, Team members, Integrations, Help and support, Sign in, Page not found |
| Also | ThemeProvider, ThemeScript, useTheme, LabelsProvider and useLabels (built-in texts in your language), smaller styles (`core.css`, `charts.css`, `ai.css`), all AI parts in `@amanthakur/neev/ai`, tokens as CSS (`@amanthakur/neev/tokens.css`) and JSON (`@amanthakur/neev/tokens.json`) |

The [example dashboard](https://amanthakur.github.io/Neev/examples/dashboard/) uses the basic and dashboard
components, with a chatbot in the corner. The [example AI assistant](https://amanthakur.github.io/Neev/examples/assistant/)
is a full chat app built with `AssistantChat`; its source is in
[`docs-site/app/examples/assistant`](docs-site/app/examples/assistant).

The dashboard's source is in
[`docs-site/app/examples/dashboard`](docs-site/app/examples/dashboard): copy the folder into your app to start from it.

More examples: an [agent house](https://amanthakur.github.io/Neev/examples/agent-house/) and an
[agent timeline](https://amanthakur.github.io/Neev/examples/agent-timeline/), where agents work, talk and report to a lead
agent, a [multi-agent chat](https://amanthakur.github.io/Neev/examples/multi-agent/), a
[stocks chat](https://amanthakur.github.io/Neev/examples/stocks-chat/), and a [voice agent](https://amanthakur.github.io/Neev/examples/voice-agent/), sign-in examples for
[AI products](https://amanthakur.github.io/Neev/examples/ask-neev/) and
[simple apps](https://amanthakur.github.io/Neev/examples/neev-books/), and settings pages for
[notifications](https://amanthakur.github.io/Neev/examples/notification-settings/) and your
[account](https://amanthakur.github.io/Neev/examples/account/). All data in them is made up.

## AI chat in five lines

Every chat component takes a `respond` function: it gets the conversation and returns the answer, or streams it.
Call your model from your own server so the API key never reaches the browser.

```tsx
"use client";
import { AssistantChat, textStreamResponder } from "@amanthakur/neev";

const respond = textStreamResponder({ url: "/api/chat" }); // your route streams plain text

export default function Assistant() {
  return <AssistantChat respond={respond} storageKey="my-app-chats" />;
}
```

To try it without a model, use `createMockResponder({ text: "Hello" })`. The
[Designing for AI](https://amanthakur.github.io/Neev/docs/ai/) page explains the rules the AI components follow.

## How it is made

- **No dependencies.** React 19 is the only requirement. Menus, tabs, tooltips, toasts, the data table and the charts
  are written by hand. Dialogs and drawers use the browser’s `<dialog>`; selects, checkboxes and radios are native
  controls, styled.
- **Plain CSS on tokens.** Every colour, radius, shadow and curve is a CSS variable such as `--nv-accent`. It works
  with Tailwind, CSS modules or no CSS tooling at all. Tailwind v4 needs [one line](https://amanthakur.github.io/Neev/docs/installation/#tailwind-h)
  for the layer order.
- **Your CSS wins.** Neev’s styles live in the `neev` cascade layer, so your own rules override them without
  `!important`. Change a token and every component follows.
- **Light and dark.** Dark values are chosen, not inverted. Neev follows the device until someone picks a theme, and
  `class="dark"` or `class="light"` forces a theme on any element, with its focus ring and shadows.
- **Accessible.** Keyboard and screen reader support on every component, following the WAI-ARIA patterns. Text meets
  WCAG AA contrast in both themes; a test checks every token pair. Charts carry a hidden data table and can be read
  point by point with the arrow keys.
- **Room to read.** 15px body text and 36px controls with a mouse, controls that answer in at least 44px on touch screens. Animation stops
  for people who ask for reduced motion.
- **Server components.** Interactive components are marked `"use client"`, so you can import them anywhere in the
  Next.js App Router.

## Customise

```css
/* Anywhere in your own CSS */
:root,
.light,
.dark {
  --nv-accent: light-dark(#0f766e, #5eead4);
  --nv-radius-lg: 8px;
}
```

Every component also takes `className`. To change a component more deeply, copy it from [`src/components`](src/components) into your project. It may also need
its stylesheet from [`src/styles`](src/styles), helpers from [`src/lib`](src/lib) and other components. Each component's
docs page lists every file.

## Working on Neev

You need Node.js 22 and pnpm 10.

```bash
pnpm install
pnpm docs:dev     # docs site at http://localhost:3000
pnpm check        # type check, lint, tests, dist check and docs build
pnpm test:browser # axe on every docs page in a real browser, after pnpm docs:build
```

```
src/components/   the components
src/styles/       one stylesheet per component, bundled into dist/styles.css
src/lib/          icons, theme, hooks
scripts/tokens.mjs   the design tokens
scripts/build.mjs    builds dist/ (committed, because people install straight from GitHub)
tests/            Vitest, Testing Library and axe
docs-site/        the docs site and the example dashboard, published to GitHub Pages
```

See [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Licence

[MIT](LICENSE). Use Neev in commercial work, change it and ship it without asking. The bundled fonts, Geist and
Geist Mono (© Vercel) and Anek (© The Anek Project Authors), are under the [SIL Open Font License](src/fonts/OFL.txt).

### Releasing

1. Raise the version in `package.json`, date the changelog, run `pnpm build` and push.
2. On GitHub, open **Actions**, **Release**, **Run workflow**. It adds the tag and the GitHub release.
3. To publish on npm, run `npm login` and `npm publish` in a clean copy of that tag.
