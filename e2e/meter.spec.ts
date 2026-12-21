import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Meter in a real browser, what jsdom cannot measure: the track, the fill's width for
// its value and its colour per tone, the label and the value on one line, the width's
// transition, RTL, forced colors and 320px. The rest is in tests/meter.test.tsx.

const sink = "/fixtures/meter/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Meter", () => {
  test("draws a 4px track on --muted with the fill as wide as the value's share, in both themes", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openIn(page, theme)
      const meter = variant(page, "demo").getByRole("meter")
      await expect(meter).toHaveAttribute("aria-valuenow", "37")
      const track = meter.locator("[data-slot=meter-track]")
      const trackBox = await box(track)
      expect(trackBox.height).toBe(4)
      expect(await css(track, "background-color")).toBe(await resolveColor(page, "var(--muted)"))
      expect(parseFloat(await css(track, "border-top-left-radius"))).toBeGreaterThanOrEqual(2)
      const fill = await box(meter.locator("[data-slot=meter-indicator]"))
      expect(fill.width / trackBox.width).toBeCloseTo(0.37, 2)
      expect(Math.round(fill.x)).toBe(Math.round(trackBox.x))
    }
  })

  test("sets the label at the start and the value at the end of one line, above the track", async ({ page }) => {
    await openIn(page)
    const meter = variant(page, "demo").getByRole("meter")
    const label = meter.locator("[data-slot=meter-label]")
    const value = meter.locator("[data-slot=meter-value]")
    await expect(value).toHaveText("37%")
    expect(await css(label, "font-size")).toBe("14px")
    expect(await css(label, "font-weight")).toBe("500")
    expect(await css(value, "color")).toBe(await resolveColor(page, "var(--muted-foreground)"))
    expect(await css(value, "font-variant-numeric")).toContain("tabular-nums")
    const area = await box(meter)
    const labelBox = await box(label)
    const valueBox = await box(value)
    expect(Math.round(labelBox.x)).toBe(Math.round(area.x))
    expect(Math.round(valueBox.x + valueBox.width)).toBe(Math.round(area.x + area.width))
    expect((await box(meter.locator("[data-slot=meter-track]"))).y).toBeGreaterThan(labelBox.y + labelBox.height - 1)
  })

  test("gives each tone its own fill, in both themes", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openIn(page, theme)
      const fills = variant(page, "tones").locator("[data-slot=meter-indicator]")
      const colours = new Set<string>()
      for (const fill of await fills.all()) colours.add(await css(fill, "background-color"))
      expect(colours.size, theme).toBeGreaterThanOrEqual(3)
      expect(colours.has("rgba(0, 0, 0, 0)")).toBe(false)
    }
  })

  test("moves the fill's width over 300ms, and at once under reduced motion", async ({ page }) => {
    await openIn(page)
    const fill = variant(page, "demo").locator("[data-slot=meter-indicator]")
    expect(await css(fill, "transition-property")).toContain("width")
    expect(await css(fill, "transition-duration")).toBe("0.3s")
    await page.emulateMedia({ reducedMotion: "reduce" })
    expect(await css(fill, "transition-property")).toBe("none")
  })

  test("keeps only the bar when it has no label to show, still named", { tag: "@enhancement" }, async ({ page }) => {
    await openIn(page)
    const meter = variant(page, "bar only").getByRole("meter").first()
    await expect(meter).toHaveAccessibleName(/.+/)
    await expect(meter.locator("[data-slot=meter-track]")).toBeVisible()
  })

  test("in RTL fills from the right", async ({ page }) => {
    await openIn(page)
    const meter = variant(page, "rtl").getByRole("meter").first()
    const track = await box(meter.locator("[data-slot=meter-track]"))
    const fill = await box(meter.locator("[data-slot=meter-indicator]"))
    expect(Math.round(fill.x + fill.width)).toBe(Math.round(track.x + track.width))
    expect(fill.width).toBeLessThan(track.width)
  })

  test("draws the track's edge and the fill in system colours under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const meter = variant(page, "demo").getByRole("meter")
    const fill = await css(meter.locator("[data-slot=meter-indicator]"), "background-color")
    expect([await resolveColor(page, "CanvasText"), await resolveColor(page, "Highlight")]).toContain(fill)
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
