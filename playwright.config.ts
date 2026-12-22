import { defineConfig, devices } from "@playwright/test"

// Real-browser checks of what jsdom cannot see: computed styles, focus,
// :has() rules, field sizing, forced colors and the phone layout.
// Runs against the playground in a production build on its own port, so the dev
// server on 3100 keeps running (Next 16 builds into a separate folder) and the
// browsers test what yolkui.com serves. Unit tests stay in tests/ (Vitest).
const port = Number(process.env.E2E_PORT ?? 3200)

export default defineConfig({
  testDir: "e2e",
  // Screenshot baselines are macOS only; GitHub's runners are Linux, so CI leaves them out.
  testIgnore: process.env.CI ? ["visual.spec.ts", "theme-baseline.spec.ts"] : [],
  fullyParallel: true,
  // Two browsers at a time keeps the laptop cool; the suite takes longer instead.
  workers: 2,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  // Snapshots differ per browser and OS, so each keeps its own baseline.
  snapshotPathTemplate: "{testDir}/__screenshots__/{testFilePath}/{arg}-{projectName}-{platform}{ext}",
  // No pixel budget: a 1% budget let two swapped footer buttons pass.
  // GitHub's runners are slower than the Mac: a first paint or a measure can take longer there.
  expect: { timeout: process.env.CI ? 10_000 : 5_000, toHaveScreenshot: { animations: "disabled" } },
  // On GitHub's Linux runners Firefox and WebKit run several times slower than Chromium:
  // steps that take a second on the Mac ran past the 30-second limit on the playground
  // page. They get 60 there.
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, timeout: process.env.CI ? 60_000 : 30_000 },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, timeout: process.env.CI ? 60_000 : 30_000 },
    { name: "iphone", use: { ...devices["iPhone 15"] }, timeout: process.env.CI ? 60_000 : 30_000 },
  ],
  webServer: {
    command: `YOLKUI_FIXTURES=1 next build && YOLKUI_FIXTURES=1 next start -p ${port}`,
    url: `http://localhost:${port}/playground`,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
})
