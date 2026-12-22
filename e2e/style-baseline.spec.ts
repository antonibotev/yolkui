import { readdirSync, existsSync } from "node:fs"
import { expect, test } from "@playwright/test"

// Every kitchen sink in both themes, compared to the pixel. While the components'
// classes move into a style sheet, nothing a person sees may change: a single pixel
// off fails. Baselines are macOS and Chromium only; write them on purpose with
// npx playwright test e2e/style-baseline.spec.ts --project=chromium --update-snapshots

test.skip(({ browserName, isMobile }) => browserName !== "chromium" || isMobile, "one browser is enough to prove nothing moved")

const sinks = readdirSync("app/fixtures", { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(`app/fixtures/${entry.name}/kitchen-sink/page.tsx`))
  .map((entry) => entry.name)
  .sort()

for (const theme of ["light", "dark"] as const) {
  for (const name of sinks) {
    test(`${name} · ${theme}`, async ({ page }) => {
      // Calendars and date fields draw today: one fixed day keeps the picture still.
      await page.clock.setFixedTime(new Date("2026-11-18T12:00:00"))
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
      await page.setViewportSize({ width: 1280, height: 800 })
      await page.goto(`/fixtures/${name}/kitchen-sink`)
      await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
      await expect(page.locator("section[data-variant]").first()).toBeVisible()
      // Lazy pictures load only near the viewport: bring each in and wait for it.
      for (const img of await page.locator("img").all()) {
        await img.scrollIntoViewIfNeeded()
        await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete)).toBe(true)
      }
      await page.evaluate(() => document.fonts.ready)
      await page.evaluate(() => window.scrollTo(0, 0))
      await expect(page).toHaveScreenshot(`${name}-${theme}.png`, {
        fullPage: true,
        threshold: 0,
        maxDiffPixels: 0,
        // A spinner turns by the clock of the compositor, not the page's.
        mask: [page.locator("[data-slot=spinner]")],
      })
    })
  }
}
