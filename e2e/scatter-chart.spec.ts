import { expect, test, type Page } from "@playwright/test"
import { css } from "./helpers"

// Scatter Chart in a real browser: the pointer, the keyboard, forced colors and 320px.
// The rest of its list is in tests/scatter-chart.test.tsx.

const sink = "/fixtures/scatter-chart/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const plot = (page: Page, name: string) => variant(page, name).getByRole("application")

test.describe("Scatter Chart", () => {
  test("takes focus with an outline, and the arrows walk it", async ({ page }) => {
    await page.goto(sink)
    const chart = plot(page, "demo")
    await expect(variant(page, "demo").locator("[data-slot=scatter-chart-dot]").first()).toBeVisible()
    await chart.focus()
    await page.keyboard.press("ArrowRight")
    await expect(variant(page, "demo").getByRole("status")).toContainText("Elm Drive")
    expect(await variant(page, "demo").evaluate((el) => [el, ...el.querySelectorAll("*")].some((node) => getComputedStyle(node).outlineStyle === "solid" && getComputedStyle(node).outlineWidth === "2px"))).toBe(true)
  })

  test("ArrowLeft goes to the next dot right to left", async ({ page }) => {
    await page.goto(sink)
    const chart = variant(page, "rtl")
    await expect(chart.locator("[data-slot=scatter-chart-dot]").first()).toBeVisible()
    await plot(page, "legend").focus()
    await page.keyboard.press("Tab")
    await expect(plot(page, "rtl")).toBeFocused()
    await expect(chart.getByRole("status")).toContainText("28")
    await page.keyboard.press("ArrowLeft")
    await expect(chart.getByRole("status")).toContainText("33")
  })

  test("under the pointer a dot turns hollow, with a line to each axis and the tooltip 16px above", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no pointer")
    await page.goto(sink)
    const chart = variant(page, "demo")
    const dot = chart.locator("[data-slot=scatter-chart-dot]").nth(6)
    await expect(dot).toBeVisible()
    await dot.scrollIntoViewIfNeeded()
    const at = (await dot.boundingBox())!
    const middle = { x: at.x + at.width / 2, y: at.y + at.height / 2 }
    // 9px from the middle: beside the dot, on the space that answers for it.
    await page.mouse.move(middle.x + 9, middle.y)
    await expect(chart.locator("circle[stroke]")).toHaveCount(1)
    await expect(chart.locator("[data-slot=chart-hover-line] line")).toHaveCount(2)
    // The two lines cross in the middle of the dot.
    expect(await chart.evaluate((el) => {
      const [across, up] = el.querySelectorAll("[data-slot=chart-hover-line] line")
      const ring = el.querySelector("circle[stroke]")!
      return [ring.getAttribute("cx") === up.getAttribute("x1"), ring.getAttribute("cy") === across.getAttribute("y1")]
    })).toEqual([true, true])
    await expect.poll(async () => {
      const tip = (await chart.locator("[data-slot=chart-tooltip-content]").boundingBox())!
      return Math.abs(middle.y - 4 - (tip.y + tip.height) - 16) <= 1 && Math.abs(tip.x + tip.width / 2 - middle.x) <= 1
    }).toBe(true)
    await page.mouse.move(0, 0)
    await expect(chart.locator("[data-slot=chart-tooltip-content]")).toHaveCount(0)
  })

  test("the lines of the grid lie on whole pixels, in one line with those beside the names", { tag: "@enhancement" }, async ({ page }) => {
    await page.goto(sink)
    const chart = variant(page, "demo")
    await expect(chart.locator("[data-slot=chart-index-labels] line").first()).toBeAttached()
    const lines = await chart.evaluate((el) => {
      const places = (selector: string, end: string) => [...new Set([...el.querySelectorAll(selector)].map((line) => Number(line.getAttribute(end))))].sort((a, b) => a - b)
      return { grid: places(".recharts-cartesian-grid-vertical line", "x1"), names: places("[data-slot=chart-index-labels] line", "x1"), across: places(".recharts-cartesian-grid-horizontal line", "y1") }
    })
    expect(lines.grid.length).toBeGreaterThan(2)
    expect(lines.across.length).toBeGreaterThan(2)
    for (const place of [...lines.grid, ...lines.across]) expect(place % 1).toBe(0.5)
    for (const place of lines.names) expect(lines.grid).toContain(place)
  })

  test("a pointer that only passes over a dot leaves no tooltip behind", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no pointer")
    await page.goto(sink)
    const chart = variant(page, "demo")
    const dot = chart.locator("[data-slot=scatter-chart-dot]").nth(6)
    await expect(dot).toBeVisible()
    await dot.scrollIntoViewIfNeeded()
    const at = (await dot.boundingBox())!
    // The same nodes must stay under the pointer while the tooltip opens and closes.
    await dot.evaluate((node) => node.setAttribute("data-kept", ""))
    for (let i = 0; i < 5; i++) {
      await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2)
      await page.mouse.move(0, 0)
    }
    await expect(chart.locator("[data-slot=chart-tooltip-content]")).toHaveCount(0)
    await expect(chart.locator("[data-kept]")).toHaveCount(1)
  })

  test("a click opens no dot, and a tap opens the one under it", async ({ page, isMobile }) => {
    await page.goto(sink)
    const chart = variant(page, "demo")
    const dot = chart.locator("[data-slot=scatter-chart-dot]").first()
    await expect(dot).toBeVisible()
    if (isMobile) {
      await dot.tap()
      await expect(chart.getByRole("status")).toContainText("Oak Street")
    } else {
      await plot(page, "demo").click({ position: { x: 20, y: 20 } })
      await expect(chart.getByRole("status")).toHaveCount(0)
    }
  })

  test("in forced colors the marks keep the colors of the legend", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto(sink)
    const section = variant(page, "legend")
    await expect(section.locator("[data-slot=scatter-chart-dot]").first()).toBeVisible()
    const square = section.getByRole("listitem").first().locator("[style*=background], [class*=bg-]").first()
    expect(await css(square, "background-color")).toBe(await css(section.locator("[data-slot=scatter-chart-dot] circle:last-child").first(), "fill"))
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
