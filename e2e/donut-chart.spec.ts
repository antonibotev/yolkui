import { expect, test, type Page } from "@playwright/test"
import { css } from "./helpers"

// Donut Chart in a real browser: the part under the pointer in the middle, the list, forced colors and 320px.
// The rest of its list is in tests/donut-chart.test.tsx.

const sink = "/fixtures/donut-chart/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

test.describe("Donut Chart", () => {
  test("the middle shows the part under the pointer, then the total again", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no pointer")
    await page.goto(sink)
    const chart = variant(page, "demo")
    const part = chart.locator(".recharts-pie-sector path").first()
    await expect(part).toBeVisible()
    await part.scrollIntoViewIfNeeded()
    const svg = (await chart.locator("svg.recharts-surface").boundingBox())!
    // A point on the ring at three o'clock, where the first part always lies.
    await page.mouse.move(svg.x + svg.width / 2 + Math.min(svg.width, svg.height) / 2 - 8, svg.y + svg.height / 2)
    const center = chart.locator("[data-slot=donut-chart-center]")
    await expect(center).toHaveText(/3,150.*Desktop/)
    await page.mouse.move(0, 0)
    await expect(center).toHaveText(/6,355.*Visitors/)
  })

  test("in forced colors the parts keep the colors of the list", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto(sink)
    const section = variant(page, "legend")
    const part = section.locator(".recharts-pie-sector path").first()
    await expect(part).toBeVisible()
    const square = section.getByRole("listitem").first().locator("[style*=background], [class*=bg-]").first()
    expect(await css(square, "background-color")).toBe(await css(part, "fill"))
  })

  test("fits a 320px screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(sink)
    await expect(page.locator("section[data-variant]").first()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})

test.describe("before the page's script runs", () => {
  test.use({ javaScriptEnabled: false })

  test("fits a 320px screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(sink)
    await expect(page.locator("[data-slot=chart]").first()).toBeAttached()
    // Nothing on the page may be scrolled sideways to: the box of every chart ends on the screen.
    const ends = await page.locator("[data-slot=chart]").evaluateAll((all) => all.map((el) => [Math.round(el.getBoundingClientRect().right), getComputedStyle(el).overflowX]))
    expect(ends.length).toBeGreaterThan(0)
    for (const [end, overflow] of ends) expect([Number(end) <= 320, overflow]).toEqual([true, "hidden"])
  })
})
