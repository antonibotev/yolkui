import { expect, test, type Page } from "@playwright/test"
import { css } from "./helpers"

// Bar Chart in a real browser: the width of the bars and the space between them, the pointer, the keyboard, forced colors and 320px.
// The rest of its list is in tests/bar-chart.test.tsx.

const sink = "/fixtures/bar-chart/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const plot = (page: Page, name: string) => variant(page, name).getByRole("application")

test.describe("Bar Chart", () => {
  // 4px where there is room; in the narrow column of the kitchen sink the space thins out with the bars.
  test("keeps space between the bars of a day, in a wide card and a narrow one", async ({ page, isMobile }) => {
    const gap = async (chart: ReturnType<typeof variant>, count: number) => {
      const bars = chart.locator(".recharts-bar-rectangle path")
      await expect(bars.first()).toBeVisible()
      const [a, b] = await Promise.all([0, count].map((i) => bars.nth(i).boundingBox()))
      // Null while the chart draws again at its measured size.
      return a && b ? Math.round(Math.abs(b.x - a.x) - a.width) : null
    }
    await page.goto(sink)
    await expect.poll(() => gap(variant(page, "demo"), 8)).toBe(2)
    test.skip(isMobile, "a phone has no wide card")
    await page.goto("/docs/components/bar-chart")
    await expect.poll(() => gap(page.locator("[data-slot=bar-chart]").last(), 8)).toBe(4)
  })

  test("stands the bars of each group in the middle between its two lines", { tag: "@enhancement" }, async ({ page }) => {
    // The widest difference between the space before a group and after it, over every chart on the page with lines between its groups.
    const off = () =>
      page.locator("[data-slot=bar-chart]").evaluateAll((charts) => {
        let groups = 0
        let most = 0
        for (const chart of charts) {
          const across = chart.querySelectorAll(".recharts-cartesian-grid-horizontal line").length > 0
          const [start, size, at] = across ? ["y", "height", "y1"] : ["x", "width", "x1"]
          const lines = [...chart.querySelectorAll(`.recharts-cartesian-grid-${across ? "horizontal" : "vertical"} line`)].map((line) => Number(line.getAttribute(at))).sort((a, b) => a - b)
          const bars = [...chart.querySelectorAll(".recharts-bar-rectangle path")].map((bar) => [Number(bar.getAttribute(start)), Number(bar.getAttribute(start)) + Number(bar.getAttribute(size))])
          const names = chart.querySelectorAll(".recharts-bar").length
          for (let i = 1; i < lines.length; i++) {
            const inside = bars.filter(([a, b]) => (a + b) / 2 > lines[i - 1] && (a + b) / 2 < lines[i])
            // A group with a missing value has a hole at one side.
            if (!inside.length || inside.length < names) continue
            groups++
            most = Math.max(most, Math.abs(Math.min(...inside.map(([a]) => a)) - lines[i - 1] - (lines[i] - Math.max(...inside.map(([, b]) => b)))))
          }
        }
        return groups > 50 ? most : null
      })
    await page.goto(sink)
    await expect.poll(async () => ((await off()) ?? 1) < 0.01).toBe(true)
  })

  test("fills the hovered day without rounding, behind the bars", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no pointer")
    await page.goto(sink)
    await expect(variant(page, "demo").locator(".recharts-bar-rectangle path").first()).toBeVisible()
    await plot(page, "demo").hover()
    const band = variant(page, "demo").locator("[data-slot=bar-chart-cursor]")
    await expect(band).toBeVisible()
    expect(await band.getAttribute("rx")).toBeNull()
    expect(await band.evaluate((el) => Boolean(el.compareDocumentPosition(el.closest("svg")!.querySelector(".recharts-bar-rectangle")!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true)
  })

  test("takes focus with an outline, and the arrows walk its points", async ({ page }) => {
    await page.goto(sink)
    const chart = plot(page, "demo")
    await expect(variant(page, "demo").locator(".recharts-bar-rectangle path").first()).toBeVisible()
    await chart.focus()
    await page.keyboard.press("ArrowRight")
    await expect(variant(page, "demo").getByRole("status")).toContainText("Nov 2")
    expect(await variant(page, "demo").evaluate((el) => [el, ...el.querySelectorAll("*")].some((node) => getComputedStyle(node).outlineStyle === "solid" && getComputedStyle(node).outlineWidth === "2px"))).toBe(true)
  })

  test("ArrowLeft goes to the next point right to left", async ({ page }) => {
    await page.goto(sink)
    await expect(variant(page, "rtl").locator(".recharts-bar-rectangle path").first()).toBeVisible()
    await plot(page, "rtl").focus()
    await page.keyboard.press("ArrowLeft")
    await expect(variant(page, "rtl").getByRole("status")).toContainText("2 نوفمبر")
  })

  test("the tooltip opens under the pointer, inside the chart, and leaves with it", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no pointer")
    await page.goto(sink)
    await expect(variant(page, "demo").locator(".recharts-bar-rectangle path").first()).toBeVisible()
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

  test("in forced colors the marks keep the colors of the legend", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto(sink)
    const section = variant(page, "percent")
    await expect(section.locator(".recharts-bar-rectangle path").first()).toBeVisible()
    const square = section.getByRole("listitem").first().locator("[style*=background], [class*=bg-]").first()
    expect(await css(square, "background-color")).toBe(await css(section.locator(".recharts-bar-rectangle path").first(), "fill"))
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
