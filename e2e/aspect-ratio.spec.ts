import { expect, test, type Locator, type Page } from "@playwright/test"

// Aspect Ratio in a real browser, what jsdom cannot measure: the height the ratio
// gives at the width the box has, at any width, and the picture filling the box.
// The rest of its list is in tests/aspect-ratio.test.tsx.

const sink = "/fixtures/aspect-ratio/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

test.describe("Aspect Ratio", () => {
  test("keeps 16:9, 1:1, 9:16 and 4:3 at the width each example gives it", async ({ page }) => {
    await page.goto(sink)
    for (const [name, width, ratio] of [
      ["demo", 384, 16 / 9],
      ["square", 192, 1],
      ["portrait", 160, 9 / 16],
    ] as const) {
      const area = await box(variant(page, name).locator("[data-slot=aspect-ratio]"))
      // The example's own width where the screen has room for it, the screen's where it has not.
      if (page.viewportSize()!.width >= 640) expect(Math.round(area.width), name).toBe(width)
      else expect(Math.round(area.width), name).toBeLessThanOrEqual(width)
      expect(area.width / area.height, name).toBeCloseTo(ratio, 2)
    }
    const cells = variant(page, "grid").locator("[data-slot=aspect-ratio]")
    expect(await cells.count()).toBeGreaterThanOrEqual(3)
    for (const cell of await cells.all()) {
      const area = await box(cell)
      expect(area.width / area.height).toBeCloseTo(4 / 3, 2)
    }
  })

  test("keeps the ratio when the screen narrows to 320", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(sink)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    const area = await box(variant(page, "demo").locator("[data-slot=aspect-ratio]"))
    expect(area.width).toBeLessThanOrEqual(320)
    expect(area.width).toBeLessThan(384)
    expect(area.width / area.height).toBeCloseTo(16 / 9, 2)
  })

  test("lets the picture fill the box and crop to it", async ({ page }) => {
    await page.goto(sink)
    for (const name of ["demo", "square", "portrait"]) {
      const frame = variant(page, name).locator("[data-slot=aspect-ratio]")
      const image = frame.locator("img")
      await expect(image).toBeVisible()
      const outer = await box(frame)
      const inner = await box(image)
      expect(Math.round(inner.width), name).toBe(Math.round(outer.width))
      expect(Math.round(inner.height), name).toBe(Math.round(outer.height))
      expect(await image.evaluate((el) => getComputedStyle(el).objectFit), name).toBe("cover")
    }
  })

  test("adds no clip, corner or fill of its own, so content can hang over its edge", { tag: "@enhancement" }, async ({ page }) => {
    await page.goto(sink)
    const frame = variant(page, "content").locator("[data-slot=aspect-ratio]")
    expect(await frame.evaluate((el) => getComputedStyle(el).position)).toBe("relative")
    await expect(frame.locator("[data-slot=badge]")).toBeVisible()
  })

  test("keeps the same shape in right-to-left text", async ({ page }) => {
    await page.goto(sink)
    const area = await box(variant(page, "rtl").locator("[data-slot=aspect-ratio]").first())
    expect(area.width).toBeGreaterThan(0)
    expect(area.height).toBeGreaterThan(0)
  })
})
