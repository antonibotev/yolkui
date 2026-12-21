import { expect, test, type Locator, type Page } from "@playwright/test"
import { css } from "./helpers"

// Spinner in a real browser, what jsdom cannot measure: the size drawn, the line's real
// thickness at each size, the spin and its slower turn under reduced motion, and the
// size a Button, a Badge and an Input Group give it. The rest is in tests/spinner.test.tsx.

const sink = "/fixtures/spinner/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
// A turning square's bounding box is wider than the square, so the size is the CSS width.
const sizeOf = async (spinner: Locator) => parseFloat(await css(spinner, "width"))
/** The line's thickness on screen: the stroke on the 24 grid, scaled to the size drawn. */
const line = async (spinner: Locator) => (parseFloat(await css(spinner, "stroke-width")) * (await sizeOf(spinner))) / 24

test.describe("Spinner", () => {
  test("is 16px with a 1.5px line by default, in the text colour", async ({ page }) => {
    await page.goto(sink)
    const spinner = variant(page, "alone").locator("[data-slot=spinner]").first()
    expect(await sizeOf(spinner)).toBe(16)
    expect(await css(spinner, "height")).toBe("16px")
    expect(await line(spinner)).toBeCloseTo(1.5, 2)
    expect(await css(spinner, "stroke")).toBe(await css(spinner, "color"))
    expect(await css(spinner, "fill")).toBe("none")
  })

  test("keeps the line 1.5px at 12, 16 and 20, and 2px from 24 up, growing with the icon after", async ({ page }) => {
    await page.goto(sink)
    const spinners = variant(page, "size").locator("[data-slot=spinner]")
    const expected = [
      [12, 1.5],
      [16, 1.5],
      [20, 1.5],
      [24, 2],
      [32, 2.667],
    ]
    expect(await spinners.count()).toBe(expected.length)
    for (const [index, [size, thickness]] of expected.entries()) {
      const spinner = spinners.nth(index)
      expect(await sizeOf(spinner), `size ${size}`).toBe(size)
      expect(await line(spinner), `line at ${size}`).toBeCloseTo(thickness, 2)
    }
  })

  test("spins once a second, and once in two under reduced motion, never stopping", async ({ page }) => {
    await page.goto(sink)
    const spinner = variant(page, "alone").locator("[data-slot=spinner]").first()
    expect(await css(spinner, "animation-name")).toBe("spin")
    expect(await css(spinner, "animation-duration")).toBe("1s")
    expect(await css(spinner, "animation-iteration-count")).toBe("infinite")
    await page.emulateMedia({ reducedMotion: "reduce" })
    expect(await css(spinner, "animation-name")).toBe("spin")
    expect(await css(spinner, "animation-duration")).toBe("2s")
  })

  test("takes the size and the line its host gives an icon: a Button, a Badge, an Input Group", { tag: "@enhancement" }, async ({ page }) => {
    await page.goto(sink)
    for (const name of ["button", "badge", "input group"]) {
      const spinners = await variant(page, name).locator("svg.animate-spin, [data-slot=spinner]").all()
      expect(spinners.length, name).toBeGreaterThan(0)
      for (const spinner of spinners) {
        const size = await sizeOf(spinner)
        expect([12, 14, 16], `${name}: ${size}`).toContain(size)
        expect(await line(spinner), `${name} at ${size}`).toBeCloseTo(1.5, 1)
      }
    }
  })

  test("takes a colour from a text class", async ({ page }) => {
    await page.goto(sink)
    const spinners = variant(page, "color").locator("[data-slot=spinner]")
    const colours = new Set<string>()
    for (const spinner of await spinners.all()) colours.add(await css(spinner, "stroke"))
    expect(colours.size).toBeGreaterThan(1)
  })

  test("keeps turning the same way in right-to-left text", async ({ page }) => {
    await page.goto(sink)
    const spinner = variant(page, "rtl").locator("[data-slot=spinner]").first()
    expect(await css(spinner, "animation-direction")).toBe("normal")
    await expect(spinner).toBeVisible()
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(sink)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
