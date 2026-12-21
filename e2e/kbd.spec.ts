import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Kbd in a real browser, what jsdom cannot measure: the cap's size, its text, its icon,
// the outline it becomes in a Button and its colours in a Tooltip, and forced colors.
// The rest of its list is in tests/kbd.test.tsx.

const sink = "/fixtures/kbd/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

test.describe("Kbd", () => {
  test("draws a cap 20 tall and 20 wide or more, rounded 4, with 12px text in the sans font", async ({ page }) => {
    await page.goto(sink)
    for (const cap of await variant(page, "demo").locator("[data-slot=kbd]").all()) {
      const area = await box(cap)
      expect(Math.round(area.height)).toBe(20)
      expect(Math.round(area.width)).toBeGreaterThanOrEqual(20)
      expect(await css(cap, "border-top-left-radius")).toBe("4px")
      expect(await css(cap, "font-size")).toBe("12px")
      expect(await css(cap, "font-family")).not.toMatch(/mono/i)
      expect(await css(cap, "user-select")).toBe("none")
    }
  })

  test("fills the cap from the text colour at low strength, in both themes", async ({ page }) => {
    for (const [theme, alpha] of [
      ["light", 0.05],
      ["dark", 0.07],
    ] as const) {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
      await page.goto(sink)
      await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
      const cap = variant(page, "demo").locator("[data-slot=kbd]").first()
      const fill = (await css(cap, "background-color")).match(/[\d.]+%?/g)!
      expect(parseFloat(fill[fill.length - 1]), theme).toBeCloseTo(alpha, 2)
      expect(await css(cap, "color")).toBe(await resolveColor(page, "var(--muted-foreground)"))
    }
  })

  test("draws a key's icon 12px with a 1.5px line", async ({ page }) => {
    await page.goto(sink)
    const icon = variant(page, "icons").locator("[data-slot=kbd] svg").first()
    const area = await box(icon)
    expect(area.width).toBe(12)
    expect(area.height).toBe(12)
    // 3 on the 24 grid at 12px is 1.5px.
    expect(await css(icon, "stroke-width")).toBe("3px")
  })

  test("sets the keys of a group 4 apart", async ({ page }) => {
    await page.goto(sink)
    const caps = variant(page, "group").locator("[data-slot=kbd-group]").first().locator("[data-slot=kbd]")
    const first = await box(caps.nth(0))
    const second = await box(caps.nth(1))
    expect(second.x - (first.x + first.width)).toBeGreaterThanOrEqual(4)
  })

  test("in a Button becomes an outline in the label's colour, with no fill", async ({ page }) => {
    await page.goto(sink)
    for (const button of await variant(page, "button").getByRole("button").all()) {
      const cap = button.locator("[data-slot=kbd]").first()
      expect(await css(cap, "background-color")).toBe("rgba(0, 0, 0, 0)")
      expect(await css(cap, "color")).toBe(await css(button, "color"))
      expect(await css(cap, "box-shadow")).not.toBe("none")
    }
  })

  test("in a Tooltip takes the tooltip's text colour on a light fill", async ({ page, isMobile }) => {
    test.skip(isMobile, "a tooltip needs a pointer or a keyboard")
    await page.goto(sink)
    await variant(page, "tooltip").getByRole("button").first().focus()
    const tooltip = page.getByRole("tooltip")
    await expect(tooltip).toBeVisible()
    const cap = tooltip.locator("[data-slot=kbd]").first()
    expect(await css(cap, "color")).toBe(await resolveColor(page, "var(--background)"))
    expect((await box(cap)).height).toBe(20)
  })

  test("keeps key names left to right inside right-to-left text", async ({ page }) => {
    await page.goto(sink)
    const group = variant(page, "rtl").locator("[data-slot=kbd-group]").first()
    expect(await css(group, "direction")).toBe("ltr")
    const caps = group.locator("[data-slot=kbd]")
    expect((await box(caps.nth(0))).x).toBeLessThan((await box(caps.nth(1))).x)
  })

  test("keeps the cap's edge under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto(sink)
    const cap = variant(page, "demo").locator("[data-slot=kbd]").first()
    expect(await css(cap, "border-top-width")).toBe("1px")
    expect(await css(cap, "border-top-color")).toBe(await resolveColor(page, "CanvasText"))
  })

  test("at 320px nothing scrolls sideways", { tag: "@enhancement" }, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(sink)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
