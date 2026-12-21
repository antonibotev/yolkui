import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Timeline in a real browser, what jsdom cannot measure: the marker and its dot on the
// title's line, the line between events, each status's dot, the horizontal layout,
// forced colors and 320px. The rest of its list is in tests/timeline.test.tsx.

const sink = "/fixtures/timeline/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Timeline", () => {
  test("puts an 8px dot in a 20px marker on the title's line, the text 32 from the item's start", async ({ page }) => {
    await openIn(page)
    const item = variant(page, "demo").locator("[data-slot=timeline-item]").first()
    const marker = await box(item.locator("[data-slot=timeline-marker]"))
    expect([marker.width, marker.height]).toEqual([20, 20])
    const dot = await box(item.locator("[data-slot=timeline-dot]"))
    expect([dot.width, dot.height]).toEqual([8, 8])
    const title = await box(item.locator("[data-slot=timeline-title]"))
    expect(Math.abs(dot.y + dot.height / 2 - (title.y + title.height / 2))).toBeLessThanOrEqual(1)
    const area = await box(item)
    expect(Math.round(title.x - area.x)).toBe(32)
  })

  test("draws a 1px line under each dot down to the next one, and none after the last event", async ({ page }) => {
    await openIn(page)
    const items = variant(page, "demo").locator("[data-slot=timeline-item]")
    const count = await items.count()
    expect(count).toBeGreaterThan(2)
    const first = items.first()
    const line = first.locator("[data-slot=timeline-connector]")
    const lineBox = await box(line)
    expect(lineBox.width).toBe(1)
    const dot = await box(first.locator("[data-slot=timeline-dot]"))
    expect(Math.abs(lineBox.x + 0.5 - (dot.x + dot.width / 2))).toBeLessThanOrEqual(0.5)
    expect(await css(line, "background-color")).toBe(await resolveColor(page, "var(--border)"))
    const marker = await box(first.locator("[data-slot=timeline-marker]"))
    expect(Math.round(lineBox.y - (marker.y + marker.height))).toBe(4)
    const last = items.nth(count - 1).locator("[data-slot=timeline-connector]")
    expect((await last.count()) === 0 || !(await last.isVisible())).toBe(true)
  })

  test("tells the statuses apart: solid for done, a ring round the current, hollow for what is to come", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openIn(page, theme)
      const section = variant(page, "status")
      const foreground = await resolveColor(page, "var(--foreground)")
      const done = section.locator("[data-slot=timeline-item][data-status=complete] [data-slot=timeline-dot]").first()
      expect(await css(done, "background-color")).toBe(foreground)
      const current = section.locator("[data-slot=timeline-item][data-status=current]")
      await expect(current).toHaveAttribute("aria-current", "step")
      expect(await css(current.locator("[data-slot=timeline-dot]"), "background-color")).toBe(foreground)
      expect(await css(current.locator("[data-slot=timeline-dot]"), "box-shadow")).not.toBe("none")
      const upcoming = section.locator("[data-slot=timeline-item][data-status=upcoming]").first()
      const hollow = upcoming.locator("[data-slot=timeline-dot]")
      // Hollow: the page's own colour inside, so the line never shows through it.
      expect(await css(hollow, "background-color")).toBe(await resolveColor(page, "var(--background)"))
      // 1.5px in the styles; a screen draws whole device pixels, so it computes to 1 at 1x and 1.33 at 3x.
      const edge = parseFloat(await css(hollow, "border-top-width"))
      expect(edge).toBeGreaterThanOrEqual(1)
      expect(edge).toBeLessThanOrEqual(1.5)
      expect(await css(hollow, "border-top-style")).toBe("solid")
      expect(await css(upcoming.locator("[data-slot=timeline-title]"), "color")).toBe(await resolveColor(page, "var(--muted-foreground)"))
    }
  })

  test("lays a horizontal timeline in a row of equal steps, the marker above the text", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await openIn(page)
    const items = variant(page, "horizontal").locator("[data-slot=timeline-item]")
    const boxes = await Promise.all((await items.all()).map(box))
    expect(boxes.length).toBeGreaterThan(2)
    // Equal steps: each marker starts the same distance after the one before.
    const step = boxes[1].x - boxes[0].x
    expect(step).toBeGreaterThan(40)
    for (const [index, area] of boxes.entries()) {
      expect(Math.round(area.y)).toBe(Math.round(boxes[0].y))
      if (index > 0) expect(Math.round(area.x - boxes[index - 1].x)).toBe(Math.round(step))
    }
    const first = items.first()
    const marker = await box(first.locator("[data-slot=timeline-marker]"))
    const title = await box(first.locator("[data-slot=timeline-title]"))
    expect(title.y).toBeGreaterThan(marker.y + marker.height - 1)
  })

  test("draws an icon marker 24 with a 12px icon", { tag: "@enhancement" }, async ({ page }) => {
    await openIn(page)
    const marker = variant(page, "icons").locator("[data-slot=timeline-marker]").first()
    expect((await box(marker)).width).toBe(24)
    const icon = marker.locator("svg")
    expect((await box(icon)).width).toBe(12)
    expect(await css(icon, "stroke-width")).toBe("3px")
  })

  test("in RTL puts the markers at the right of the text", async ({ page }) => {
    await openIn(page)
    const item = variant(page, "rtl").locator("[data-slot=timeline-item]").first()
    const marker = await box(item.locator("[data-slot=timeline-marker]"))
    const title = await box(item.locator("[data-slot=timeline-title]"))
    expect(marker.x).toBeGreaterThan(title.x)
  })

  test("draws the dot and the line in CanvasText under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const item = variant(page, "demo").locator("[data-slot=timeline-item]").first()
    const canvasText = await resolveColor(page, "CanvasText")
    expect(await css(item.locator("[data-slot=timeline-dot]"), "background-color")).toBe(canvasText)
    expect(await css(item.locator("[data-slot=timeline-connector]"), "background-color")).toBe(canvasText)
  })

  test("at 320px nothing scrolls sideways, the horizontal timeline included", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    for (const item of await variant(page, "horizontal").locator("[data-slot=timeline-item]").all()) {
      const area = await box(item)
      expect(Math.round(area.x + area.width)).toBeLessThanOrEqual(320)
    }
  })
})
