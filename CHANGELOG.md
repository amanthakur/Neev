# Changelog

All notable changes to Neev. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions
follow [Semantic Versioning](https://semver.org/). Pin a release with `npm install github:amanthakur/Neev#v<version>`.

## Unreleased

## 2.0.0, 30 December 2026

### Moving from 1.0.0

1. **The package has a new name.** `neev` on npm is somebody else's project. Install again with
   `npm install github:amanthakur/Neev`, remove the old `neev` line from your package.json, and change your imports from
   `"neev"` to `"@amanthakur/neev"` (also `/styles.css`, `/tokens.css`, `/tokens.json` and `/icons`).
2. **Removed tokens.** `--nv-ai-from`, `--nv-ai-to`, `--nv-ai-gradient`, `--nv-ai-glow` and `--nv-ai-panel-*`: use
   `--nv-accent` and the surface tokens. The 15 `--nv-primary`, `--nv-secondary` and `--nv-tertiary` tokens with their
   `on-`, `-hover` and `-container` forms: use `--nv-accent`, or a palette colour like `--nv-indigo-700`.
3. **Your accent.** `--nv-accent` now also sets `--nv-accent-soft` and `--nv-chart-1`. If you set those two yourself, you
   can take them out.
4. **Loading buttons are no longer `disabled`.** They keep the keyboard focus, ignore presses and have
   `aria-disabled="true"`. Change tests and CSS that look for `:disabled` on a loading button.

### Fixed

- **Dark sections on a light page** get the dark focus ring and the dark raised and overlay shadows.
- **Text fields have a 3:1 edge** on every surface, and the tests check it. `--nv-control-line` is a little darker in light.
- **Right to left:** set `dir="rtl"` on the page or a part of it. Layout, Switch, sliding parts, arrows and arrow keys
  turn around. Charts, recordings and code keep running left to right.
- **Touch:** small controls answer in an area at least 44px tall on touch screens, without looking larger.
- **Busy buttons keep the focus:** Button, AiButton, SocialButton, AiSuggestion, InlineEdit and ResendCode.
- `TagGroup` gives every tag its own list item, also when the tags come from `map`. They stood too close together.
- `SidebarNav` brings the current page into view in a long list.
- At 320px, the weather card's hours and the heatmap can be scrolled with the keyboard, and the buttons of the AI
  composer no longer overlap.

### Added

- **Other languages:** `LabelsProvider` replaces every text the components say by themselves, about 550 of them, in one
  place. `labels.json` lists them for translators, and `useLabels` is there for your own components.
- **Smaller styles:** `core.css`, `charts.css` and `ai.css`, for apps that don't need everything. `core.css` is 32 KB
  gzipped, against 52 KB for `styles.css`, which stays the same.
- **`@amanthakur/neev/ai`** has all AI components. They are still in the main entry too.
- **Docs:** every component page says when to use it and when not to, its states, its keys and its accessibility, and
  whether it is Stable, Beta or Experimental. Labels, tables and overlays have a table that helps to choose.
- **Checks:** axe runs on every docs page in a real browser, in light, in dark and at 320px. Stylelint keeps spacing on
  the scale and media queries on the breakpoints.

### Changed

- The sidebar shows from 900px, as the breakpoints page says, and no longer from 1024px. Other odd breakpoints moved to
  the nearest of the four, and about 60 spacing values moved by less than a pixel to a step of the scale.
- `--nv-accent-soft` is mixed from the accent, and `--nv-chart-1` is the accent, so one token changes your brand colour.
- Docs: search with ⌘K or Ctrl+K, the Tailwind v4 layer order, one set of control sizes, and the files behind every
  component.

### Added: Neev Calls

- **Four new templates that belong together:** choosing who to call, a one-to-one call, a group call, and the notes
  afterwards. Camera, microphone and screen sharing are real and stay in the browser; the other people are a script.
- The people are photo portraits made by AI and in the public domain, so nobody's real face is used.
- **Invite by email** on the start page, and **Add people** during both calls: people who are missing, or anyone by email,
  one address or a pasted list. A call for two becomes a group without stopping, up to nine people. Your own mail app
  sends the invitation, and addresses never appear in the page's link.
- If somebody joins while Lekha records, she stops until that person agrees too.
- **Lekha, the agent who takes notes,** asks before she records, waits until everyone agrees, shows that she is
  recording, and can be paused. Every note leads back to the words it came from.

### Added: Neev-AI-Native

- **A new template**, the front door of an AI app: a hello, one box, five quick starts, spoken chat, saved chats and
  history, behind a large doorway of light. It works in light, dark and on phones.
- `AskComposer` takes `onTalk`. While the box is empty, Send becomes the button that starts a spoken conversation.

- Its hello follows the time of day. The person's profile sits at the foot of the side bar, with a menu for the account,
  plan, settings, theme, help and signing out.
- The doorway's colours follow Light and Dark when they are picked by hand, not only the device.
- `DropdownMenuRadioGroup`: one choice out of a few inside a menu, as a list or in a row.

### Fixed: accessibility

- `Drawer` and `Sheet` no longer add a second page header for screen readers.
- **High contrast:** switches, progress bars and everything selected now show in Windows contrast themes, in the
  person's own highlight colour. Chart colours, swatches and heatmaps keep their real colours.
- **Focus on sliders** is Neev's full 2px ring. It was a faint glow.
- **Characters and agent faces** blink when they appear and when you point at them. They used to blink for ever.
- **Agent house and Agent timeline:** the question to you is announced to screen readers and stays open for 20 seconds
  instead of 7. "Let Neev decide now" moves on at once.
- **Small screens:** charts, image generation and marketing no longer scroll sideways at 320px.
- **Headings:** `Markdown`, `ChatThread`, `AgentProgress` and `AgentBuilder` take `headingLevel`, and `SectionHeader`
  takes `titleId`. Headings inside `Markdown` start at that level, whatever the text itself starts with.
- Long names in `BarList` wrap instead of being cut, and the last two labels under a chart no longer overlap.
- `ProgressDots`: the current dot you can press is a dot again, not a tall pill.
- Filter bar hints and counts on a selected sidebar row have more contrast.
- The site has its own "page not found" page.

### Added: `SkipLink`

- The first link on a page. It appears on Tab and takes people past the menu to the content. The docs and the studio
  templates use it.

### Fixed: scrollbars that should not be there

- Menus no longer show a sideways scrollbar. The separator line was 1px too long on each side.
- The colour picker's popup and tables with a hidden heading no longer overflow by a pixel or three.
- Where a menu, list, dialog or table does need to scroll, its scrollbar is now thin and quiet.

### Added: two templates for a team of agents

- **Agent house:** each agent has a room. They work, talk to each other in speech bubbles, and carry their reports up to
  Neev, who decides what happens next and writes the final report.
- **Agent timeline:** the same team as rows. Bars fill as the work moves, lines join the agents who talked, and Neev's
  decisions sit on top. Press a task to read its talk and report.
- In both, Neev makes the big choice after a few seconds, or waits if you say that you will decide.

### Changed: agents are Neev characters

- `AgentAvatar` is Neev's round character in its own colours unless you say otherwise. `color="own"` is new.
- `AgentCreator` offers Neev's four characters. Pass `shapes={AGENT_SHAPES}` to offer the paper shapes too; an agent that
  already has one keeps it.
- **Multi-agent chat:** every agent is a Neev character, also in browsers that had saved the old faces.

### Added: 400 more icons

- **`neev/icons`** has 400 new icons in 17 groups, drawn on the same grid and line: arrows, layout, files, editing, AI,
  chat, people, media, shop, charts, time, security, devices, travel, nature, everyday, and India and craft.
  `import { rocket } from "neev/icons"`, then `<Icon name={rocket} />`. An app ships only the ones it imports.
- Every `icon` prop takes either a name, as before, or an imported icon. The type is `IconSource`; `IconName` still names
  the 105 everyday icons.
- `iconGroups` lists the whole set, for icon pickers.
- **Docs:** search the set, copy the code or the SVG of any icon, or download them all.

### Added: Neev’s own logo and characters

- **`NeevIcon`, `NeevMark` and `NeevWordmark`** draw the new logo. The icon swaps its lettered eyes for dots below 44px.
- **`NeevCharacter`** is one of four arches: round, pointed, cusped and stepped. They blink, look around or follow the
  pointer, change mood, think and talk. With reduced motion they stand still.
- `AiMark` shows the new icon unless you pass your own mark. The `arch` icon matches it.
- **`VoiceOrb`** is now Neev itself: its door opens like a mouth as it speaks. `kind` picks another character.
- `AgentAvatar` gains the four characters as shapes, and `EmptyState` takes `art`.
- **Docs:** a Brand page with rules, the film and files to download, and a new share picture and home-screen icon.

### Added: a composer that changes shape, and an assistant's home

- **`AskComposer`** is one box with four shapes. Type @ to add a call, order or file; drop files or paste a link; record a
  note; and pick from ideas for what to ask next. What people were writing is kept throughout. `compact` rests as one line.
- Its parts work alone: `MentionTag`, `MentionList`, `IdeaStrip`, `DropArea` and `RecordingBar`.
- **Home page cards:** `CardBoard` (drag cards into your own order, also from the keyboard), `RecentFiles`, `CallCard`,
  `SuggestedTask` and `TaskPanel`.
- **Examples:** Assistant home is rebuilt, AI composer is new, and Chat starter uses the new composer.
- `Attachment` takes an `icon`. `ChatThread` keeps the last line in view when the composer under it grows.

### Added: motion in every control

- **Press:** everything you can press sinks fast and springs back, even on a quick tap. Small things sink more than big ones.
- **Controls:** the switch thumb stretches, ticks draw themselves, and the mark behind a chosen segment or tab slides.
- **Icons** act when pressed: the bell rings, refresh turns, send flies up, download drops.
- **Results:** `Button` takes `done` (“Saved”), with the `useDone` hook. A field turned down gives one short shake.
  `StatCard` rolls the figures that changed; `NumberRoll` does it anywhere.
- **Opening and closing:** menus grow from their button, dialogs spring in and leave quickly, a toast slides away, and
  everything that folds moves to its new height (`useHeightMotion`).
- **AI:** a new message rises, a finished step draws its tick, and an approval folds up once decided.
- **Charts** draw in when a press brings them up, never on page load.
- **New tokens:** `--nv-spring`, `--nv-spring-soft`, `--nv-spring-strong`, `--nv-dur-press` and `--nv-dur-spring`.
  `--nv-motion-press` is now 70ms.
- `ThemeProvider` turns on quick taps and icon motion. Apps without it can add `PressMotion`. With reduced motion on,
  a press dims instead of moving.

### Changed: a new look

This changes how every app that uses Neev looks. Component names and props still work. To stay on the old look, pin the
tag you use now.

- **Colour:** white pages, plain grey neutrals, and a neutral near-black dark mode. Buttons are black. Purple marks the
  thing to follow: the main line in a chart, the step in progress, a checked box, focus. The palette gains a `neutral`
  family: 27 families, 567 colours.
- **Type:** one typeface, Geist, at lighter weights. Body text is 15px. `--nv-font-display` lets headings use a face of
  their own. Anek ships for Hindi and Marathi only, and loads on pages that need it.
- **Shape and space:** controls are 36px high with 10px corners, cards have 18px corners and a hairline, and there is
  more room between things. New `--nv-radius-menu`, `--nv-field-line`, `--nv-chart-rest` and `--nv-font-metric-xl`.
- **Status:** `Lozenge` is a dot and a word. `Avatar` initials and `FeaturedIcon` are grey unless you set a tone.
- **Charts:** smooth, thinner lines and quieter grids. A missing value ends a line, so this month can stop at today.
  `LineChart` takes `hideAxis`, `hideLegend` and `ticks`; `BarChart` takes `highlight`, and a horizontal chart with one
  series writes the value beside each bar.

### Changed: every AI part

The gradients, sparkles, spinning borders, glows and shimmering text are gone.

- **Steps** look the same everywhere an agent reports: a tick for done, a purple dot for now, a small circle for later
  (new `StepMark`). **Work in progress** is a stroke that travels over a small arch.
- **`ApprovalCard`** asks its question as a title and lists what to check with `facts`. It folds to one line once decided.
- **Answers** read like a page: numbered citations in the text, tables without boxes, and one line that opens for the
  thinking, tools, searches and sources.
- **`AssistantChat`** shows sources beside the answer on wide screens, offers what to ask next (`followUps` on a message
  or a reply), and can open a saved chat first (`defaultConversation`). It also takes `start` and `mark`.
- **`Confidence`** says “Sure”, “Fairly sure” or “Not sure” with the reason. **`VoiceOrb`** is a doorway whose arches
  light up with the sound. `AgentThinking` still accepts `variant`, `shimmer` and `tone`, and ignores them.
- **Removed tokens:** `--nv-ai-from`, `--nv-ai-to`, `--nv-ai-gradient`, `--nv-ai-glow`, `--nv-ai-panel-*` and
  `--nv-dur-ai`. If your own CSS uses them, switch to `--nv-accent`.

### Added: figures without boxes

- `plain` on `StatCard` and `Card`, `size="hero"` and `note` on `StatCard`, and `StatRow` for a row of figures.

### Added: AI components and templates

- `NeedsYou`, `DocumentCanvas`, `ChangeReview` (with `diffWords`), `RunHistory`, `WritingInPlace`, `WorkIndicator` and
  `WorkMark`.
- Templates: **AI workspace** (chat beside a document), **Assistant home** and **Agent runs**. Every other template is
  redesigned: the overview, finance, marketing, projects, settings, chats, voice and all five sign-in pages.

### Added: block print and highlighted cards

- `BlockPrint`: a pattern of printing blocks, in a print or a quiet tone, with an optional stamping entrance. Its six
  colours are `--nv-print-1` to `--nv-print-6`.
- `highlight` on `Card` and `StatCard`: a near-black card for the one thing that matters most on a screen.
- `print` on `EmptyState`: a strip of the block print for a whole empty screen.
- Docs: a new home page with working components, and an index of every component.

### Fixed

- `InlineEdit`: after a save fails, focus returns to the field, so Escape and typing work straight away.
- `Waveform` no longer throws when it has almost no width.
- `DateTimePicker`: the date and time fields keep a gap between them.
- `ChatComposer` no longer takes focus when it first appears, which scrolled long pages down to it. Pass `autoFocus` on
  pages that are only a chat.
- `DatePicker` and `DateTimePicker`: the date field is announced as a combobox that opens a calendar, so its
  open and closed state is valid ARIA.

### Added: voice

- Hooks: `useMicrophone` (asks only when called, plain errors, mute, device list, live level), `useRecorder`
  (record, pause, resume, stop, discard, time limit), `useSpeechToText` (live words, and `onSpeechStart` so a
  speaking agent can be interrupted), `useTextToSpeech` (word-by-word progress, cancel), `getPeaks`, `readLevel`,
  `formatClock`.
- Components: `VoiceOrb` (the agent's presence: breathes, listens, thinks, speaks), `Waveform` (live level, or a
  scrubber for playback), `AudioMessage` (voice note with speed and transcript), `VoiceRecorder`, `PushToTalk`
  (hold, or tap to toggle).
- Icons: mic-off, phone-off, speaker, keyboard, edit.
- Example **Talk to Neev**: a voice call you can interrupt, live captions, hands-free or hold to talk, typing
  instead, voice notes with live transcripts, and a recordings library kept in the browser.

### Added: Motion lab, springs, FLIP and Sheet

- `useSpring`: a spring you can interrupt. It keeps a throw's speed, stops when grabbed, and jumps with reduced motion.
- `flip` and `useFlipList`: move things smoothly to their new place after a change.
- `Sheet`: a bottom sheet with medium and large heights, a grabber, Escape, and drag, throw or grab mid-flight.
- The Motion page has a **Motion lab**: a curve playground with slow motion, a menu that grows from its button,
  a sheet you can throw, a card that becomes its page, an AI answer's choreography with Stop, and a motion budget.
  One switch previews the reduced-motion version of all six.

### Added: sign-in parts and four sign-in examples

- `PasswordInput` (Show/Hide, the right autocomplete), `PasswordStrength` with `scorePassword`, and `ResendCode`
  (wait, then send a new code).
- Four examples, each with every step: sign in, sign up, a code by email, forgot password, a new password and done.
  Every step has its own address, so Back and links work.
  - **Ask Neev** (AI): a story panel in the AI gradient beside the sign-in card.
  - **Neev Labs** (AI, developers): providers first, and a diagram of agents in three slides.
  - **Sign up to continue** (AI, passwordless): appears over the app only when someone tries to send.
  - **Neev Books** (a simple business app): the same flow with a teal panel that shows invoicing at work.

### Added: brand roles, the colour wheel and 546 palette colours

- **Brand roles:** `--nv-primary` (purple), `--nv-secondary` (indigo) and `--nv-tertiary` (pink), each with `on-`,
  `-hover`, `-container` and `on-…-container` tokens for light and dark. Every pair is tested at 4.5:1 or more.
- **Palette:** 26 families with 21 shades each (25 to 975), 546 colours. New families: azure, chartreuse,
  magenta and vermilion. The 11 main shades kept their values (yellow's middle shades are brighter).
- **Colour wheel:** `tokens.json` has `wheel`, naming the family for each primary, secondary and tertiary colour.
  The Colour page can order the palette by the wheel and show all 21 shades.

### Added: the full palette

- 22 colour families from Amber to Yellow, 11 shades each (50 to 950), made in OKLCH so the steps are even.
  Neev's own colours sit exactly on it (the accent is `purple-700`, danger is `red-700`, warning is `amber-700`).
  Use them as `var(--nv-blue-600)`, or read them from `tokens.json` under `palette`.
- A Palette section on the Colour page: copy any shade as a variable, hex or OKLCH, search, jump A to Z, move with
  the arrow keys, and see each shade's contrast with white and black text and which Neev tokens use it.

### Finished: testing, voice, account and chats

- **Accessibility:** no axe issues on any of the 207 docs and example pages, in light and dark. Code colours,
  the success colour (`--nv-success` is now `#177545`), progress dots and the stock range control were fixed.
  The carousel track is focusable, and tabs only point at panels that exist.
- **Tested in WebKit** (the engine family behind Safari) at phone and desktop widths, with keyboard-only walks
  of the new pages.
- **AgentCreator voice:** says when voices are loading, missing or don't match the language; lists the agent's
  language first and reads the sample in it. New `onPreview` prop to use your own voice service.
- **Account example:** change and crop a photo, add a real passkey with the browser's prompt, schedule account
  deletion with typed confirmation and a way to cancel, live password strength, email change that waits for
  confirmation, recovery codes you can download or renew. Saved in the browser, with a reset.
- **Multi-agent example:** export chats to a file, import them back, clear all with undo. Its toasts now show.

### Added: agents, stocks and settings

- **Agents:** AgentAvatar and AgentAvatarGroup (9 drawn shapes, 6 faces, 6 colours, thinking and speaking states),
  AgentCreator (look, name, role, language, a voice sample from the browser, speaking speed), AgentLimitsCard
  (memory used by part, plus plan limits and when they reset) and AgentThinking (four motions with a timer).
  AgentProgress can now collapse, shows "N steps left", and a step can carry `progress`. New `useStepRunner` hook.
  New agent colour tokens: `--nv-agent-indigo` and friends.
- **Stocks:** StockCompareCard, Watchlist and MarketSummary, also as chat parts (`compare`, `watchlist`, `market`).
- **Settings:** NotificationMatrix (updates by channel, with always-on cells and Reset to defaults).
- **Examples:** the multi-agent chat is rebuilt (pinned, renamed and deleted chats with undo, an agent editor,
  progress and limits beside the chat). New stocks chat, notification settings and account pages. Every settings
  page shares one menu along the top.

### Added: the rest of the Board UI comparison

- **Charts:** SankeyChart (flows between stages, with every flow in a table), RadialBarChart (a half circle split
  into parts or filled against a limit) and StageBars (one bar split by stage). Each takes `hideCaption`.
- **Blocks:** SettingsModal (sections as vertical tabs; list and section take turns on phones), EventCalendar
  (month grid, dots on phones, the chosen day's events below), DataGrid (edit cells in place, with validation),
  SocialButton (takes the provider's own mark; Neev ships no logos).
- **AI:** ComposerPanel (joined to the top of the composer), ComposerTool (toggles like Web search) and
  ModelPicker (models described by what they're good at). `ModelOption` gains `description`, `badge` and
  `disabled`.
- **Templates:** AI profile (memories to edit or forget, instructions, tone), chat starter (the smallest complete
  chat), project board (board, calendar and editable list views), finance and marketing dashboards, and workspace
  settings (company, team and notifications, on tabs or in a modal).

### Added: AI-native parts, charts and templates

- **Generative UI in chat.** A message can hold parts (`MessagePart`) that a responder streams with
  `{ type: "part", part }` and updates by id. Built-in kinds draw themselves: thinking, tool, search, tasks,
  progress, weather, stock and places. Other kinds go to `renderPart` on AssistantChat, Chatbot, ChatThread and
  Message. `createMockResponder` takes a `script` of chunks and pauses for demos.
- AI components: ThinkingTrace, AgentProgress, AgentTaskList, ToolCall, WebSearch, Questionnaire,
  AttachmentTray (the composer now shows image thumbnails), WorkingIndicator, PromptLibrary, UsageLimit,
  AgentBuilder, WeatherCard, StockCard and PlacesCard. ChatComposer and AssistantChat take slash `commands`.
- Components: NumberField, SearchField, ColorPicker, ChipGroup, CloseButton, Meter and Carousel.
- Charts: AreaChart (stacked), ComboChart, ScatterChart, RadarChart, BarList, FunnelChart and Heatmap.
- 15 new icons for weather, tools, money and support.
- Example pages: AI chat, Multi-agent chat, AI image generation, Agent builder, Billing, Team members,
  Integrations, and Help and support.

### Fixed

- KeybindingHint names its keys through hidden text instead of `aria-label` on `<kbd>`, which isn't allowed.

### Changed

- **One size scale for every control:** 24, 28, 32, 40 and 48px (`xs` to `xl`), each with its own padding, gap,
  icon and text size. Button, Input, Select, ButtonGroup, SegmentedControl, ActionBar and TokenInput take the same
  `size` names, so controls of one size line up. **Small is now 28px (it was 24px)**; use `xs` for the old height.
  Every size is at least 44px on touch screens.
- **Tighter corners:** controls 6px (`--nv-radius-md`, was 10px), cards and menus 12px (was 14px), dialogs 16px.
  **Buttons are no longer pills.** Tabs, segmented controls and button groups follow.
- Button only sets `data-size` when you pass `size`, so buttons inside a sized group take the group's size.

- A cleaner look. Text has three levels: `--nv-ink`, `--nv-ink-2` and the new `--nv-ink-3`. **`--nv-ink-2` is now
  darker** and is meant for descriptions and help; the old, lighter grey is `--nv-ink-3`, for times, captions and
  placeholders. If you used `--nv-ink-2` for meta text, switch it to `--nv-ink-3`.
- Cards have a hairline and `--nv-shadow-xs`. Secondary buttons have a stronger edge (`--nv-line-strong`) and
  `--nv-shadow-button`; primary and danger buttons have `--nv-shadow-button-fill`. Fields and pickers have
  `--nv-shadow-xs`.
- Badge takes an info tone, a dot, an avatar, a rounded shape, three sizes and a remove button. StatCard takes a
  featured icon, actions and a footer, and its change reads as a quieter bordered pill.
- DonutChart's total shrinks to fit inside the ring.

- Neev is now dense, like a work tool: body text is 14px and controls are 32px with a mouse (44px on touch). Every
  existing component moved to the new scale.
- Spacing tokens are a new 14-step scale from `--nv-space-3xs` (2px) to `--nv-space-7xl` (80px). `--nv-space-l` is
  now 16px, and `--nv-space-xs` is 6px. Radius steps are smaller to suit the denser controls.
- The docs are grouped like a full design system: Foundations, Primitives, Forms and inputs, Images and icons,
  Labels, Layout, Loading, Messages, Navigation, Overlays, Status, Text and data, and AI.

### Added

- Tokens: `--nv-control-h-xs`, `--nv-control-h-xl`, and `--nv-control-px-*`, `--nv-control-gap-*`,
  `--nv-control-icon-*`, `--nv-control-text-*` for every step. A Size page in Foundations.
- ActionList, ActionBar, NavList, SegmentedControl, SelectPanel, TokenInput, UnderlineNav, Details, CounterLabel,
  KeybindingHint, RelativeTime, CopyButton, Truncate, ConfirmationDialog and `useConfirm`, each with a docs page.
- Tooltip takes `describes={false}` when it repeats the control's own name.

- New tokens: `--nv-ink-3`, `--nv-line-strong`, `--nv-shadow-xs`, `--nv-shadow-button`, `--nv-shadow-button-fill` and
  `--nv-rating`.
- FeaturedIcon, CommandMenu (⌘K), FileUploader, ButtonGroup, Divider, SectionHeader, FilterBar, ActivityFeed,
  NotificationList, ProgressCircle, Gauge, DonutChart, TreeView, CodeInput, Rating, ContextMenu and BadgeGroup, each
  with a docs page.
- Example pages: Settings, Sign in and Page not found. The example dashboard has ⌘K search, notifications,
  featured stat cards, a donut chart and an activity feed.

- Foundations: type, weight and composite font tokens; negative spacing; border widths and the focus ring;
  elevation surfaces with hover and pressed states; an overflow shadow; layer tokens; motion durations, curves and
  named transitions; breakpoints; an information tone; AI gradient, glow and duration. Guideline pages for colour,
  typography, spacing, elevation, motion, radius and border, grid and breakpoints, iconography, accessibility and
  writing.
- Primitives: Box, Stack, Inline, Flex, Grid, GridItem, Bleed, Text, Heading, MetricText, Pressable, Link, FocusRing,
  VisuallyHidden, Portal, Show, Hide, useBreakpoint and useMediaQuery.
- Forms: Calendar, DatePicker, TimePicker, DateTimePicker, Combobox, Range and InlineEdit.
- Images, labels and status: Avatar, AvatarGroup, Image, Tile, ObjectIcon, Lozenge, Tag, TagGroup, DateLabel,
  Spinner, ProgressBar, ProgressDots, ProgressTracker and Comment.
- Messages and overlays: Banner, SectionMessage, InlineMessage, Popup, InlineDialog, Drawer and Spotlight. Dialog has
  xl and full sizes and warning and danger looks; toasts take two actions and a bold look, to work as flags.
- Navigation and data: Breadcrumbs, Pagination, MenuGroup, MenuSection, MenuItem, Page, PageHeader, Panel, Code,
  TableTree and SortableList. CodeBlock has line numbers and highlighted lines. DataTable selects rows, with bulk
  actions.
- AI: GeneratingBorder, AiButton, AiSkillTag and AiSuggestion, and a rewritten Designing for AI guide with eight rules.
- 30 icons.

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
