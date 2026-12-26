import { expect, test, type Page } from "@playwright/test"
import { css } from "./helpers"

// Chart in a real browser: the keyboard, the tooltip, forced colors and 320px.
// The rest of its list is in tests/chart.test.tsx.

const sink = "/fixtures/chart/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const plot = (page: Page, name: string) => variant(page, name).getByRole("application")

test.describe("Chart", () => {
  test("the arrows walk the points of a chart written in Recharts", async ({ page }) => {
    await page.goto(sink)
    await expect(variant(page, "tooltip").locator(".recharts-bar-rectangle path").first()).toBeVisible()
    await plot(page, "tooltip").focus()
    await page.keyboard.press("ArrowRight")
    await expect(variant(page, "tooltip").getByRole("status")).toContainText("Tuesday")
  })

  test("right to left, the numbers of the value axis stand outside the bars", async ({ page }) => {
    await page.goto(sink)
    const chart = variant(page, "rtl")
    const bars = chart.locator(".recharts-bar-rectangle path")
    await expect(bars.first()).toBeVisible()
    const edges = (all: Element[]) => all.map((el) => [el.getBoundingClientRect().left, el.getBoundingClientRect().right])
    const right = Math.max(...(await bars.evaluateAll(edges)).map(([, end]) => end))
    const labels = await chart.locator(".recharts-yAxis-tick-labels text").evaluateAll(edges)
    expect(labels.length).toBeGreaterThan(2)
    for (const [start] of labels) expect(start).toBeGreaterThanOrEqual(right)
  })

  test("in forced colors the legend keeps the colors of the chart", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto(sink)
    const shape = variant(page, "demo").locator(".recharts-radar-polygon path").first()
    await expect(shape).toBeVisible()
    const square = variant(page, "demo").locator("[data-slot=chart-legend-content] [style*=background]").first()
    expect(await css(square, "background-color")).toBe(await css(shape, "stroke"))
  })

  test("fits a 320px screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(sink)
    await expect(page.locator("section[data-variant]").first()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
