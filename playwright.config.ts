import { defineConfig, devices } from "@playwright/test";

const port = process.env.PORT || "4173";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const origin = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 2,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], baseURL: origin, trace: "retain-on-failure" },
  webServer: { command: "npm run preview", url: `${origin}${base}/`, reuseExistingServer: false },
});
