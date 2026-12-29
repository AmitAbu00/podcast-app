import { defineConfig } from "@playwright/test";

// The built site (npm run build) on a 390 x 844 phone, in mobile WebKit (iPhone) and Chromium (Android).
const port = 3400;
// BASE_URL=https://… npx playwright test runs the same tests against a deployed site.
const live = process.env.BASE_URL;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 4,
  retries: 1,
  reporter: "list",
  use: {
    baseURL: live ?? `http://localhost:${port}`,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
  },
  projects: [
    { name: "iphone", use: { browserName: "webkit" } },
    { name: "android", use: { browserName: "chromium", isMobile: true } },
  ],
  webServer: live ? undefined : {
    command: `node scripts/serve.mjs ${port}`,
    url: `http://localhost:${port}/topics`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
