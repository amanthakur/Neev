import type { NextConfig } from "next";

// The site is exported as static files for GitHub Pages, which serves it from /Neev.
// The workflow sets BASE_PATH; locally the site runs at the root.
const basePath = process.env.BASE_PATH ?? "";

const config: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default config;
