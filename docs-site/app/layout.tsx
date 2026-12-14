import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ThemeProvider, ThemeScript } from "neev";
import "neev/styles.css";
import "./docs.css";

export const metadata: Metadata = {
  title: { default: "Neev design system", template: "%s · Neev" },
  description: "Neev is a free, hand-built React design system for dashboards and apps. Install it from GitHub and import what you need.",
};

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
}
