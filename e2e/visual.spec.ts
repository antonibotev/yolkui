import { expect, test } from "@playwright/test"
import { open, section } from "./helpers"

// Screenshots of each component section in both themes. Baselines are per
// browser and OS; update them on purpose with `npm run test:e2e:update`.

test.skip(({ isMobile }) => isMobile, "desktop baselines only")

// Every component section of the playground, in its order.
const sections = [
  "Button", "Button Group", "Input", "Badge", "Avatar", "Card", "Calendar", "Segmented Control", "Tabs",
  "Checkbox", "Dropdown Menu", "Combobox", "Context Menu", "Dialog", "Alert Dialog", "Breadcrumb",
  "Pagination", "Navigation Menu", "Alert", "Progress", "Slider", "Toast", "Native Select", "Radio Group",
  "Select", "Switch", "Toggle", "Toggle Group", "Toolbar", "Accordion", "Popover", "Tooltip",
]

for (const theme of ["light", "dark"] as const) {
  for (const name of sections) {
    test(`${name} · ${theme}`, async ({ page }) => {
      // Calendar draws today, so it gets a fixed day or the picture would change every day.
      if (name === "Calendar") await page.clock.setFixedTime(new Date("2026-11-18T12:00:00"))
      await open(page, theme)
      const s = section(page, name)
      // The demo picks today once it has hydrated.
      if (name === "Calendar") await s.locator("[data-selected-single]").first().waitFor()
      // Lazy photos load only near the viewport; bring each in and wait.
      for (const img of await s.locator("img").all()) {
        await img.scrollIntoViewIfNeeded()
        await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete)).toBe(true)
      }
      await page.evaluate(() => document.fonts.ready)
      // A section taller than the window is shot in pieces; the sticky header would land in one.
      await page.locator("header.sticky").evaluate((header) => header.remove())
      await expect(s).toHaveScreenshot(`${name.toLowerCase().replace(/ /g, "-")}-${theme}.png`, {
        // The live clock of a spinner never matches; hide it.
        mask: [s.locator("[data-slot=spinner]")],
      })
    })
  }
}
