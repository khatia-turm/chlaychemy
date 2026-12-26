import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.e2e.ts",
  outputDir: "node_modules/.cache/playwright",
  globalSetup: "../server/tests/browser-shop.ts",
  use: { baseURL: "http://127.0.0.1:5174", channel: "chrome" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      use: {
        viewport: { width: 375, height: 812 },
        reducedMotion: "reduce",
        hasTouch: true,
      },
    },
  ],
});
