# Contributing to Neev

Thank you for helping. Bug reports, fixes and new components are all welcome.

## Set up

You need Node.js 22 or newer and pnpm 10.

```bash
git clone https://github.com/amanthakur/Neev.git
cd Neev
pnpm install
pnpm docs:dev
```

## How the repository fits together

- `src/components/*.tsx` are the components; `src/styles/*.css` their styles, one file each.
- `scripts/tokens.mjs` holds every design token. Change values there, never in the CSS output.
- `pnpm build` writes `dist/`: JavaScript and types from TypeScript, and `styles.css` from the tokens and the
  stylesheets. `dist/` is committed, because people install Neev straight from GitHub and nothing is built on their
  side. CI fails when it is out of date, so run `pnpm build` before you commit.
- `docs-site/` is the docs site. Each component page has a demo in `docs-site/demos/` and text in
  `docs-site/lib/content.ts`.

## Adding a component

1. Write `src/components/<name>.tsx`. Add `"use client"` at the top if it uses state, effects or event handlers.
   Use relative imports with the `.ts` or `.tsx` extension.
2. Write `src/styles/<name>.css`. Use classes that start with `nv-` and only `--nv-` tokens: no raw colours.
3. Export it from `src/index.ts`.
4. Add tests in `tests/`: keyboard use, roles and names, and an axe check.
5. Add a demo and a docs entry in `docs-site/`.
6. Run `pnpm build` and `pnpm check`.

## Rules for components

- Typed props with useful variants, and accept `className`.
- Tokens only. If you add a token, give it a dark value and add its contrast pairs to `tests/tokens.test.ts`.
- Works with a keyboard and a screen reader. Icon-only controls need a name.
- Text at least 4.5:1 contrast; borders, focus rings and chart marks at least 3:1, in light and dark.
- Works at 320px wide. Controls use `--nv-control-h`, which grows to 44px on touch screens.
- Respects `prefers-reduced-motion`.
- No new runtime dependencies.
- Plain code that someone can copy into their app and change without reading docs.

## Writing

Sentence case everywhere. Buttons say what happens (“Create order”, not “Submit”). Errors say what went wrong and how
to fix it. See the Principles page in the docs.

## Pull requests

- One change per pull request, with a line in `CHANGELOG.md` under “Unreleased”.
- Screenshots in light and dark for visual changes.
- `pnpm check` passes.

## Releases

Maintainers tag releases as `vX.Y.Z` so people can pin `github:amanthakur/Neev#vX.Y.Z`. Changes that break props or
token names bump the major version.
