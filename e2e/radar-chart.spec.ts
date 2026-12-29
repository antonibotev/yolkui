import { expect, test, type Page } from "@playwright/test"
import { css } from "./helpers"

// Radar Chart in a real browser: the pointer, the keyboard, forced colors and 320px.
// The rest of its list is in tests/radar-chart.test.tsx.

const sink = "/fixtures/radar-chart/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const plot = (page: Page, name: string) => variant(page, name).getByRole("application")

test.describe("Radar Chart", () => {
  test("takes focus with an outline, and the arrows walk it", async ({ page }) => {
    await page.goto(sink)
    const chart = plot(page, "demo")
    await expect(variant(page, "demo").locator(".recharts-radar-polygon path").first()).toBeVisible()
    await chart.focus()
    await page.keyboard.press("ArrowRight")
    await expect(variant(page, "demo").getByRole("status")).toContainText("Grip")
    expect(await variant(page, "demo").evaluate((el) => [el, ...el.querySelectorAll("*")].some((node) => getComputedStyle(node).outlineStyle === "solid" && getComputedStyle(node).outlineWidth === "2px"))).toBe(true)
  })

  test("the tooltip stands beside the shape, inside the chart, and leaves with the pointer", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no pointer")
    await page.goto(sink)
    const chart = variant(page, "demo")
    await expect(chart.locator(".recharts-radar-polygon path").first()).toBeVisible()
    await plot(page, "demo").scrollIntoViewIfNeeded()
    const box = (await plot(page, "demo").boundingBox())!
    const tooltip = chart.locator("[data-slot=chart-tooltip-content]")
    // Each corner of the six, a little out from the center.
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3
      await page.mouse.move(box.x + box.width / 2 + 50 * Math.sin(angle), box.y + box.height / 2 - 50 * Math.cos(angle))
      await expect(tooltip).toContainText(["Speed", "Grip", "Weight", "Comfort", "Price", "Range"][i])
      await expect.poll(async () => {
        const tip = (await tooltip.boundingBox())!
        return tip.x >= box.x - 1 && tip.x + tip.width <= box.x + box.width + 1 && tip.y + tip.height <= box.y + box.height + 1
      }).toBe(true)
    }
    await page.mouse.move(0, 0)
    await expect(tooltip).toBeHidden()
  })

  test("shows a line to the score and a hollow dot on each shape", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no pointer")
    await page.goto(sink)
    await expect(variant(page, "demo").locator(".recharts-radar-polygon path").first()).toBeVisible()
    await plot(page, "demo").hover({ position: { x: 300, y: 120 } })
    await expect(variant(page, "demo").locator("[data-slot=chart-hover-line]")).toBeAttached()
    await expect(variant(page, "demo").locator(".recharts-active-dot")).toHaveCount(2)
  })

  test("in forced colors the marks keep the colors of the legend", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto(sink)
    const section = variant(page, "legend")
    await expect(section.locator(".recharts-radar-polygon path").first()).toBeVisible()
    const square = section.getByRole("listitem").first().locator("[style*=background], [class*=bg-]").first()
    expect(await css(square, "background-color")).toBe(await css(section.locator(".recharts-radar-polygon path").first(), "stroke"))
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
