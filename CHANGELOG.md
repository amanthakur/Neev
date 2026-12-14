# Changelog

All notable changes to Neev. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions
follow [Semantic Versioning](https://semver.org/). Pin a release with `npm install github:amanthakur/Neev#v<version>`.

## Unreleased

### Added

- AI components for AI-native apps, built by hand like the rest:
  - `Chatbot`: a help assistant that opens from a corner button and leaves the page usable.
  - `AssistantChat`: a full-page chat with conversation history, a model picker, attachments and optional saving in
    the browser.
  - `ChatThread`, `Message`, `MessageActions` and `ChatComposer` for your own chat layouts: streaming, stop, retry,
    edit, copy, thumbs feedback, and a Latest button when you scroll up.
  - `useChat` with `createMockResponder` and `textStreamResponder` to connect any model.
  - `Markdown` that renders model output safely (no HTML is run), with tables, code blocks and citations.
  - Trust parts: `SourceList`, `Citation`, `Confidence`, `ApprovalCard`, `PromptSuggestions`, `AiMark`, `AiLabel`,
    `AiStatus`, `Reasoning` and `AgentSteps`.
  - `AiRules` and `AiRulePanel`: panels that state how your AI behaves, each with a live example.
- AI tokens: the AI gradient, four panel colours and chat bubble colours, checked for contrast in both themes.
- Seven icons: thumb-up, thumb-down, stop, paperclip, chat, new-chat and lock.
- Docs: a Designing for AI page, a page for each AI component, and an example AI assistant. The example dashboard has
  a chatbot.

### Fixed

- Tooltip content is now a `<span>`, so a tooltip can sit inside a paragraph without breaking the HTML.

## 1.0.0, December 2026

First public release.

### Added

- Design tokens as CSS variables with an `--nv-` prefix: surfaces, text, the brand purple (#7a3fb8 light,
  #b6a2fa dark), success, warning, danger, five chart colours, four elevation steps, radius, spacing, control heights
  and motion. Light and dark themes, `prefers-contrast: more`, and 44px controls on touch screens.
- Bundled Geist and Geist Mono fonts.
- Basic components: Button, Input, Textarea, Select, Label, Checkbox, RadioGroup, Radio, Switch, Badge, Card, Dialog,
  DropdownMenu, Tabs, Tooltip, Toast.
- Dashboard components: SidebarLayout, TopBar, StatCard, DataTable, LineChart, BarChart, EmptyState, Skeleton,
  FormLayout, Field, Table, ThemeToggle.
- Icon set, ThemeProvider, ThemeScript and useTheme.
- Docs site with live examples, published to GitHub Pages, and an example dashboard.
- Tests for keyboard use, ARIA roles and names, axe checks and token contrast.
