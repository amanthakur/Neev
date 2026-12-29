import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // The docs' demos import the package by name; here that means the source.
  resolve: {
    alias: [
      { find: /^@amanthakur\/neev\/icons$/, replacement: new URL("./src/icons/index.ts", import.meta.url).pathname },
      { find: /^@amanthakur\/neev$/, replacement: new URL("./src/index.ts", import.meta.url).pathname },
    ],
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
