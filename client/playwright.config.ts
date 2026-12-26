import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.e2e.ts",
  outputDir: "node_modules/.cache/playwright",
  use: { baseURL: "http://localhost:5173", channel: "chrome" },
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
