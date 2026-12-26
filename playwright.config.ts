import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  workers: 1,
  use: { baseURL: "http://127.0.0.1:9576" },
  webServer: { command: "node scripts/dev.mjs 9576", url: "http://127.0.0.1:9576", reuseExistingServer: false },
});
