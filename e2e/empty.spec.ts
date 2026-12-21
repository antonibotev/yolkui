import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Empty in a real browser, what jsdom cannot measure: the column centred in the space
// it fills, its widths and gaps, the icon square, the dashed edge, a link's focus
// outline, forced colors and 320px. The rest of its list is in tests/empty.test.tsx.

const sink = "/fixtures/empty/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

test.describe("Empty", () => {
  test("centres its column with 24 inside and 16 between the header and the actions, the header 384 wide at most", async ({ page }) => {
    await page.goto(sink)
    const empty = variant(page, "demo").locator("[data-slot=empty]")
    const area = await box(empty)
    expect(await css(empty, "padding-top")).toBe("24px")
    expect(await css(empty, "row-gap")).toBe("16px")
    expect(await css(empty, "text-align")).toBe("center")
    const header = await box(empty.locator("[data-slot=empty-header]"))
    expect(header.width).toBeLessThanOrEqual(384)
    expect(Math.abs(header.x + header.width / 2 - (area.x + area.width / 2))).toBeLessThanOrEqual(1)
    const content = await box(empty.locator("[data-slot=empty-content]"))
    expect(Math.round(content.y - (header.y + header.height))).toBe(16)
  })

  test("draws the icon in a 40px square rounded 8 on the secondary fill, its glyph 16 with a 1.5px line", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
      await page.goto(sink)
      await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
      const media = variant(page, "demo").locator("[data-slot=empty-icon]")
      const area = await box(media)
      expect([area.width, area.height]).toEqual([40, 40])
      expect(await css(media, "border-top-left-radius")).toBe("8px")
      expect(await css(media, "background-color")).toBe(await resolveColor(page, "var(--secondary)"))
      await expect(media).toHaveAttribute("aria-hidden", "true")
      const glyph = media.locator("svg")
      expect((await box(glyph)).width).toBe(16)
      expect(await css(glyph, "stroke-width")).toBe("2.25px")
    }
  })

  test("sets the title in Card's title size and the description muted", async ({ page }) => {
    await page.goto(sink)
    const empty = variant(page, "demo").locator("[data-slot=empty]")
    const title = empty.locator("[data-slot=empty-title]")
    expect(await css(title, "font-size")).toBe("16px")
    expect(await css(title, "font-weight")).toBe("600")
    expect(await css(empty.locator("[data-slot=empty-description]"), "color")).toBe(await resolveColor(page, "var(--muted-foreground)"))
  })

  test("draws a dashed edge only when border is added", async ({ page }) => {
    await page.goto(sink)
    const plain = variant(page, "demo").locator("[data-slot=empty]")
    expect(await css(plain, "border-top-width")).toBe("0px")
    const outlined = variant(page, "outline").locator("[data-slot=empty]")
    expect(await css(outlined, "border-top-width")).toBe("1px")
    expect(await css(outlined, "border-top-style")).toBe("dashed")
    expect(await css(outlined, "border-top-left-radius")).toBe("12px")
  })

  test("underlines a link in the text and shows its focus outline", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await page.goto(sink)
    const link = variant(page, "demo").getByRole("link", { name: "Learn more" })
    expect(await css(link, "text-decoration-line")).toBe("underline")
    await variant(page, "demo").getByRole("button", { name: "Import project" }).focus()
    await page.keyboard.press("Tab")
    await expect(link).toBeFocused()
    expect(await css(link, "outline-style")).toBe("solid")
    expect(await css(link, "outline-width")).toBe("2px")
  })

  test("keeps its edges in CanvasText under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto(sink)
    const canvasText = await resolveColor(page, "CanvasText")
    expect(await css(variant(page, "outline").locator("[data-slot=empty]"), "border-top-color")).toBe(canvasText)
    const media = variant(page, "demo").locator("[data-slot=empty-icon]")
    expect(await css(media, "border-top-width")).toBe("1px")
    expect(await css(media, "border-top-color")).toBe(canvasText)
  })

  test("at 320px nothing scrolls sideways and the two actions stay inside the box", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(sink)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    const empty = variant(page, "demo").locator("[data-slot=empty]")
    const area = await box(empty)
    for (const button of await empty.getByRole("button").all()) {
      const place = await box(button)
      expect(place.x).toBeGreaterThanOrEqual(area.x)
      expect(Math.round(place.x + place.width)).toBeLessThanOrEqual(Math.round(area.x + area.width))
    }
  })
})
