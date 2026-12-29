import type { Metadata } from "next";
import { CodeBlock } from "@/components/code-block";
import { PageHeader, Section } from "@/components/prose";
import { SpecTable } from "@/components/spec";

const SIZES = { styles: "52 KB", core: "32 KB", charts: "3 KB", ai: "18 KB" };

export const metadata: Metadata = { title: "Installation" };

const INSTALL = `# npm
npm install github:amanthakur/Neev

# pnpm
pnpm add github:amanthakur/Neev

# yarn
yarn add @amanthakur/neev@github:amanthakur/Neev

# bun
bun add github:amanthakur/Neev`;

const LAYOUT = `import type { ReactNode } from "react";
import { ThemeProvider, ThemeScript } from "@amanthakur/neev";
import "@amanthakur/neev/styles.css";

export default function RootLayout({ children }: { children: ReactNode }) {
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
}`;

const TAILWIND = `@layer theme, base, neev, components, utilities;
@import "tailwindcss";
@import "@amanthakur/neev/styles.css";`;

const LABELS = `"use client";
import { LabelsProvider, ThemeProvider } from "@amanthakur/neev";
import type { ReactNode } from "react";

const hindi = {
  Close: "बंद करें",
  "Next month": "अगला महीना",
  "Remove {name}": "{name} हटाएँ",
};

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LabelsProvider labels={hindi}>
      <ThemeProvider>{children}</ThemeProvider>
    </LabelsProvider>
  );
}`;

const OVERRIDE = `/* Your own CSS, anywhere after Neev. */
:root,
.light,
.dark {
  --nv-accent: light-dark(#0f766e, #5eead4); /* your colour for light and for dark */
  --nv-radius-lg: 8px;                       /* squarer cards */
}`;

export default function Installation() {
  return (
    <article>
      <PageHeader title="Installation" lede="Neev installs straight from GitHub. It needs React 19 and nothing else." />

      <Section title="1. Install the package" id="install">
        <CodeBlock lang="bash" code={INSTALL} />
        <p>
          The package is called <code>@amanthakur/neev</code>. Don’t run <code>npm install neev</code>: that name on npm belongs to another project.
        </p>
        <p>
          To stay on one version, add a tag or a commit after a hash, like <code>github:amanthakur/Neev#90d79c8</code>. GitHub lists the{" "}
          <a href="https://github.com/amanthakur/Neev/tags">tags</a> and <a href="https://github.com/amanthakur/Neev/commits/main">commits</a>. Coming from
          1.0.0? Read <a href="https://github.com/amanthakur/Neev/blob/main/CHANGELOG.md">what changed</a> first.
        </p>
      </Section>

      <Section title="2. Add the styles and the theme" id="layout">
        <p>
          Import <code>@amanthakur/neev/styles.css</code> once. It brings the fonts, the tokens and every component’s styles. <code>ThemeScript</code> applies a saved theme
          before the first paint, and <code>ThemeProvider</code> lets the theme toggle remember the choice.
        </p>
        <CodeBlock code={LAYOUT} title="app/layout.tsx (Next.js)" />
        <p>
          In Vite or another React setup, import the CSS in your entry file and wrap your app in <code>ThemeProvider</code>. Without the provider, Neev follows the
          device’s light or dark setting.
        </p>
      </Section>

      <Section title="With Tailwind CSS v4" id="tailwind">
        <p>
          Tailwind and Neev both use cascade layers, so the order has to be set once, at the top of your CSS file. Then Tailwind’s reset can’t strip Neev’s
          buttons, and Tailwind classes on a Neev component work.
        </p>
        <CodeBlock lang="css" code={TAILWIND} title="globals.css" />
        <p>
          Import <code>@amanthakur/neev/styles.css</code> here and not in your layout file as well. Without Tailwind you don’t need this step.
        </p>
      </Section>

      <Section title="3. Use components" id="use">
        <CodeBlock code={`import { Button, DataTable, StatCard } from "@amanthakur/neev";`} />
        <p>Interactive components are marked “use client”, so you can import them from Next.js server components.</p>
      </Section>

      <Section title="Smaller downloads" id="css">
        <p>
          <code>@amanthakur/neev/styles.css</code> has every component. An app that uses only a part can load less. Put <code>core.css</code> first.
        </p>
        <SpecTable
          label="Style files"
          head={["File", "What is in it", "Size, minified and gzipped"]}
          rows={[
            [<code key="a">styles.css</code>, "Everything, with the 567 palette colours", SIZES.styles],
            [<code key="b">core.css</code>, "Fonts, tokens and every component except charts and AI", SIZES.core],
            [<code key="c">charts.css</code>, "Line, area, bar and the other charts", SIZES.charts],
            [<code key="d">ai.css</code>, "Everything from @amanthakur/neev/ai", SIZES.ai],
          ]}
        />
        <p>
          The split files leave out the palette. Add <code>@amanthakur/neev/tokens.css</code> if you use colours like <code>--nv-teal-100</code>. The
          JavaScript needs no choice: your bundler takes only the components you import.
        </p>
      </Section>

      <Section title="In other languages" id="languages">
        <p>
          Neev’s components say a few words themselves, like “Close” or “Next month”, mostly for screen readers. <code>LabelsProvider</code> puts them in your
          language, all in one place. The key is the English text, and your editor completes it. What you leave out stays English.
        </p>
        <CodeBlock code={LABELS} title="app/providers.tsx" />
        <p>
          The full list for a translator is in <code>@amanthakur/neev/labels.json</code>. Keep words in braces, like <code>{"{name}"}</code>: they are filled in.
          For languages written from right to left, set <code>dir="rtl"</code> on the page.
        </p>
      </Section>

      <Section title="Make it yours" id="customise">
        <p>
          Every colour, radius, shadow and curve is a CSS variable. Neev’s styles live in the <code>neev</code> cascade layer, so any CSS you write wins
          without <code>!important</code>. Change a token and every component follows: the accent also
          sets the soft fill behind selected things and the first chart colour. Check that your accent has 4.5:1 contrast against white and against dark.
        </p>
        <CodeBlock lang="css" code={OVERRIDE} title="globals.css" />
        <p>
          You can also pass <code>className</code> to any component. Need a different version of a component? Copy it from <code>src/components</code>
          on GitHub into your project. It may also need its stylesheet, helpers from <code>src/lib</code> and other components. The “Files” section on each
          component’s page lists them all.
        </p>
      </Section>
    </article>
  );
}
