import { expect, test, type Page } from "@playwright/test"
import { css } from "./helpers"

// Sparkline in a real browser: its size, the line in forced colors and 320px.
// The rest of its list is in tests/sparkline.test.tsx.

const sink = "/fixtures/sparkline/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

test.describe("Sparkline", () => {
  test("keeps its size beside the number, inside the row", async ({ page }) => {
    await page.goto(sink)
    const row = (await variant(page, "demo").locator("> div").boundingBox())!
    for (const chart of await variant(page, "demo").getByRole("img").all()) {
      const box = (await chart.boundingBox())!
      expect(box.width).toBeGreaterThan(60)
      expect(box.x + box.width).toBeLessThanOrEqual(row.x + row.width)
    }
  })

  test("takes its size from className", async ({ page }) => {
    await page.goto(sink)
    const box = (await variant(page, "table").getByRole("img").first().boundingBox())!
    expect([box.width, box.height]).toEqual([96, 24])
  })

  test("keeps a 2px line whatever its size", { tag: "@enhancement" }, async ({ page }) => {
    await page.goto(sink)
    const line = variant(page, "gaps").locator("path[stroke], path[class*=stroke]").first()
    expect(await css(line, "vector-effect")).toBe("non-scaling-stroke")
  })

  test("fits a 320px screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(sink)
    await expect(page.locator("section[data-variant]").first()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
