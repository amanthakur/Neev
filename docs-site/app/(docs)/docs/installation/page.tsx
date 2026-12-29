import type { Metadata } from "next";
import { CodeBlock } from "@/components/code-block";
import { PageHeader, Section } from "@/components/prose";

export const metadata: Metadata = { title: "Installation" };

const INSTALL = `# npm
npm install github:amanthakur/Neev

# pnpm
pnpm add github:amanthakur/Neev

# yarn
yarn add neev@github:amanthakur/Neev

# bun
bun add github:amanthakur/Neev`;

const LAYOUT = `import type { ReactNode } from "react";
import { ThemeProvider, ThemeScript } from "neev";
import "neev/styles.css";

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
@import "neev/styles.css";`;

const OVERRIDE = `/* Your own CSS, anywhere after Neev. */
:root {
  --nv-accent: #0f766e;      /* your brand colour */
  --nv-radius-lg: 8px;       /* squarer cards */
}
.dark {
  --nv-accent: #5eead4;
}`;

export default function Installation() {
  return (
    <article>
      <PageHeader title="Installation" lede="Neev installs straight from GitHub. It needs React 19 and nothing else." />

      <Section title="1. Install the package" id="install">
        <CodeBlock lang="bash" code={INSTALL} />
        <p>
          Pin a version by adding a tag: <code>github:amanthakur/Neev#v1.0.0</code>. Updating is the same command with a newer tag.
        </p>
      </Section>

      <Section title="2. Add the styles and the theme" id="layout">
        <p>
          Import <code>neev/styles.css</code> once. It brings the fonts, the tokens and every component’s styles. <code>ThemeScript</code> applies a saved theme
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
          Import <code>neev/styles.css</code> here and not in your layout file as well. Without Tailwind you don’t need this step.
        </p>
      </Section>

      <Section title="3. Use components" id="use">
        <CodeBlock code={`import { Button, DataTable, StatCard } from "neev";`} />
        <p>Interactive components are marked “use client”, so you can import them from Next.js server components.</p>
      </Section>

      <Section title="Make it yours" id="customise">
        <p>
          Every colour, radius, shadow and curve is a CSS variable. Neev’s styles live in the <code>neev</code> cascade layer, so any CSS you write wins
          without <code>!important</code>. Change a token and every component follows.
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
