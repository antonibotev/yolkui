import { expect, test, type Page } from "@playwright/test"
import { css } from "./helpers"

// Line Chart in a real browser: the pointer, the keyboard, a gap in the line, forced colors and 320px.
// The rest of its list is in tests/line-chart.test.tsx.

const sink = "/fixtures/line-chart/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const plot = (page: Page, name: string) => variant(page, name).getByRole("application")

test.describe("Line Chart", () => {
  test("takes focus with an outline, and the arrows walk its points", async ({ page }) => {
    await page.goto(sink)
    const chart = plot(page, "demo")
    await expect(variant(page, "demo").locator(".recharts-line-curve").first()).toBeVisible()
    await chart.focus()
    await page.keyboard.press("ArrowRight")
    await expect(variant(page, "demo").getByRole("status")).toContainText("Nov 2")
    expect(await variant(page, "demo").evaluate((el) => [el, ...el.querySelectorAll("*")].some((node) => getComputedStyle(node).outlineStyle === "solid" && getComputedStyle(node).outlineWidth === "2px"))).toBe(true)
  })

  test("stands the dots of a point on its line", { tag: "@enhancement" }, async ({ page }) => {
    await page.goto(sink)
    await expect(variant(page, "demo").locator(".recharts-line-curve").first()).toBeVisible()
    await plot(page, "demo").focus()
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("ArrowRight")
      const line = await variant(page, "demo").locator("[data-slot=chart-hover-line]").getAttribute("x1")
      const dots = variant(page, "demo").locator(".recharts-active-dot circle")
      await expect(dots).not.toHaveCount(0)
      expect(await dots.evaluateAll((all) => [...new Set(all.map((dot) => dot.getAttribute("cx")))])).toEqual([line])
    }
  })

  test("ArrowLeft goes to the next point right to left", async ({ page }) => {
    await page.goto(sink)
    await expect(variant(page, "rtl").locator(".recharts-line-curve").first()).toBeVisible()
    await plot(page, "rtl").focus()
    await page.keyboard.press("ArrowLeft")
    await expect(variant(page, "rtl").getByRole("status")).toContainText("2 نوفمبر")
  })

  test("the tooltip opens under the pointer, inside the chart, and leaves with it", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no pointer")
    await page.goto(sink)
    await expect(variant(page, "demo").locator(".recharts-line-curve").first()).toBeVisible()
    await plot(page, "demo").scrollIntoViewIfNeeded()
    const box = (await plot(page, "demo").boundingBox())!
    await page.mouse.move(box.x + box.width - 12, box.y + box.height / 2)
    const tooltip = variant(page, "demo").locator("[data-slot=chart-tooltip-content]")
    await expect(tooltip).toBeVisible()
    await expect.poll(async () => {
      const tip = (await tooltip.boundingBox())!
      return tip.x >= box.x - 1 && tip.x + tip.width <= box.x + box.width + 1
    }).toBe(true)
    await page.mouse.move(0, 0)
    await expect(tooltip).toBeHidden()
  })

  test("shows a hover line and a hollow dot on each line", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no pointer")
    await page.goto(sink)
    await expect(variant(page, "demo").locator(".recharts-line-curve").first()).toBeVisible()
    await plot(page, "demo").hover()
    await expect(variant(page, "demo").locator("[data-slot=chart-hover-line]")).toBeAttached()
    await expect(variant(page, "demo").locator(".recharts-active-dot")).toHaveCount(3)
  })

  test("in forced colors the marks keep the colors of the legend", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto(sink)
    const section = variant(page, "legend")
    await expect(section.locator(".recharts-line-curve").first()).toBeVisible()
    const square = section.getByRole("listitem").first().locator("[style*=background], [class*=bg-]").first()
    expect(await css(square, "background-color")).toBe(await css(section.locator(".recharts-line-curve").first(), "stroke"))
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
