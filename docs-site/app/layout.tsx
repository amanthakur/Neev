import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ThemeProvider, ThemeScript } from "@amanthakur/neev";
import "@amanthakur/neev/styles.css";
import "./docs.css";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  metadataBase: new URL("https://amanthakur.github.io"),
  title: { default: "Neev design system", template: "%s · Neev" },
  description: "Neev is a free, hand-built React design system for dashboards and apps. Install it from GitHub and import what you need.",
  manifest: `${BASE}/manifest.webmanifest`,
  openGraph: { siteName: "Neev", type: "website" },
  twitter: { card: "summary_large_image" },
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
