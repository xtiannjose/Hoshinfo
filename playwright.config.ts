import { defineConfig, devices } from "@playwright/test";

// Runs against the production build: `npm run build`, then `npm run test:e2e`.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No retries anywhere: a test that passes only on a rerun is a bug to fix (docs/workflow/WORKFLOW.md
  // section 2, rule 10).
  retries: 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:3000", trace: "retain-on-failure" },
  // Desktop Chrome, Safari's engine on an iPhone (where most phone visitors are), and desktop Safari, so the
  // wide-screen tests also run in WebKit (T-22, audit QA-8). For Firefox too, add
  // { name: "firefox", use: devices["Desktop Firefox"] } and run `npx playwright install firefox`.
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "iphone", use: { ...devices["iPhone 15"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: { command: "npm run start", url: "http://localhost:3000", reuseExistingServer: !process.env.CI, timeout: 120_000 },
});
