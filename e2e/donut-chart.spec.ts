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

  // The box of the drawn ring, and the thickness from the two large radii of a part.
  const ringOf = async (page: Page, name: string) => {
    // The ring is drawn after the page has measured its box.
    await expect(variant(page, name).locator(".recharts-pie-sector path").first()).toBeAttached()
    return variant(page, name).evaluate((section) => {
      const ring = section.querySelector(".recharts-pie")!.getBoundingClientRect()
      const list = section.querySelector("[data-slot=chart-legend]")!.getBoundingClientRect()
      const chart = section.querySelector("[data-slot=donut-chart]")!.getBoundingClientRect()
      const arcs = [...section.querySelector(".recharts-pie-sector path")!.getAttribute("d")!.matchAll(/A\s*([\d.]+)/g)].map((arc) => Number(arc[1]))
      const [edge, hole] = [...new Set(arcs)].filter((r) => r > 10).sort((a, b) => b - a)
      return { size: Math.round(ring.height), width: Math.round(ring.width), thickness: Math.round((edge - hole) * 100) / 100, bottom: ring.bottom, right: ring.right, list: { top: list.top, left: list.left, bottom: list.bottom }, chart: chart.height }
    })
  }
  const setHeight = (page: Page, name: string, height: string, width = "") =>
    variant(page, name).evaluate((section, [h, w]) => {
      const chart = section.querySelector<HTMLElement>("[data-slot=donut-chart]")!
      chart.style.height = h
      chart.style.width = w
    }, [height, width])

  test("the ring is 176, grows with the height of the chart and comes back, with the same thickness", async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 900 })
    await page.goto(sink)
    for (const name of ["demo", "legend"]) {
      // Wide enough for the list to stand beside the ring.
      await setHeight(page, name, "", "576px")
      await expect.poll(async () => (await ringOf(page, name)).size).toBe(176)
      expect(await ringOf(page, name)).toMatchObject({ width: 176, thickness: 19.36, chart: 176 })
      await setHeight(page, name, "300px", "576px")
      await expect.poll(async () => (await ringOf(page, name)).size).toBe(300)
      expect(await ringOf(page, name)).toMatchObject({ width: 300, thickness: 19.36, chart: 300 })
      await setHeight(page, name, "", "576px")
      await expect.poll(async () => (await ringOf(page, name)).size).toBe(176)
    }
    await expect.poll(async () => (await ringOf(page, "size")).size).toBe(288)
    expect((await ringOf(page, "size")).thickness).toBe(12)
  })

  test("in a high chart the list keeps its room: beside the ring, and under it when narrow", async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 900 })
    await page.goto(sink)
    await setHeight(page, "legend", "500px", "460px")
    await expect.poll(async () => (await ringOf(page, "legend")).size).toBe(244)
    const beside = await ringOf(page, "legend")
    expect(beside.list.left).toBeGreaterThanOrEqual(beside.right + 39)
    // Narrow: less space, then a smaller ring, so the list stays beside it. In the end it goes below, and the ring is 176 again.
    for (const [width, size, gap] of [[392, 176, 40], [372, 176, 20], [356, 160, 20], [340, 176, undefined], [300, 176, undefined]] as const) {
      for (const height of ["", "500px"]) {
        await setHeight(page, "legend", height, `${width}px`)
        await expect.poll(async () => (await ringOf(page, "legend")).size).toBe(size)
        const { right, bottom, list, thickness } = await ringOf(page, "legend")
        expect(thickness).toBe(19.36)
        if (gap) expect(Math.round(list.left - right)).toBe(gap)
        else expect(list.top).toBeGreaterThanOrEqual(bottom + 23)
      }
    }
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
