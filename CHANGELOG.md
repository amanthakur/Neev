# Changelog

All notable changes to Neev. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions
follow [Semantic Versioning](https://semver.org/). Pin a release with `npm install github:amanthakur/Neev#v<version>`.

## Unreleased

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
