import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Separator in a real browser, what jsdom cannot measure: a line one pixel thick in
// both directions, as long as its container, in the border colour, and CanvasText
// under forced colors. The rest of its list is in tests/separator.test.tsx.

const sink = "/fixtures/separator/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

test.describe("Separator", () => {
  test("draws a horizontal line 1px thick, as wide as its container, in the border colour, in both themes", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
      await page.goto(sink)
      await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
      const line = variant(page, "demo").locator("[data-slot=separator]")
      const area = await box(line)
      expect(area.height).toBe(1)
      const parent = await line.evaluate((el) => el.parentElement!.clientWidth)
      expect(Math.round(area.width)).toBe(parent)
      expect(await css(line, "background-color")).toBe(await resolveColor(page, "var(--border)"))
      await expect(line).toHaveAttribute("aria-orientation", "horizontal")
    }
  })

  test("draws a vertical line 1px wide, as tall as the row it sits in", async ({ page }) => {
    await page.goto(sink)
    const lines = variant(page, "vertical").locator("[data-slot=separator]")
    expect(await lines.count()).toBe(2)
    for (const line of await lines.all()) {
      const area = await box(line)
      expect(area.width).toBe(1)
      expect(area.height).toBe(20)
      await expect(line).toHaveAttribute("aria-orientation", "vertical")
    }
  })

  test("stays one device pixel or more on a 2x screen", { tag: "@enhancement" }, async ({ browser }) => {
    const context = await browser.newContext({ deviceScaleFactor: 2 })
    const page = await context.newPage()
    await page.goto(sink)
    const area = await box(variant(page, "demo").locator("[data-slot=separator]"))
    expect(area.height).toBe(1)
    await context.close()
  })

  test("in RTL keeps its place between the same blocks", async ({ page }) => {
    await page.goto(sink)
    const rtl = variant(page, "rtl")
    const line = rtl.locator("[data-slot=separator]").first()
    await expect(line).toBeVisible()
    expect(await css(line, "direction")).toBe("rtl")
  })

  test("is CanvasText under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto(sink)
    expect(await css(variant(page, "demo").locator("[data-slot=separator]"), "background-color")).toBe(await resolveColor(page, "CanvasText"))
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(sink)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
