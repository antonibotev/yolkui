import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Skeleton in a real browser, what jsdom cannot measure: the size its classes give it,
// the pulse and its stop under reduced motion, the outline under forced colors, and a
// swap to the loaded content that moves nothing. The rest is in tests/skeleton.test.tsx.

const sink = "/fixtures/skeleton/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

test.describe("Skeleton", () => {
  test("takes its size and shape from its classes, filled with --muted, in both themes", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
      await page.goto(sink)
      await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
      const blocks = variant(page, "demo").locator("[data-slot=skeleton]")
      const avatar = await box(blocks.nth(0))
      expect([avatar.width, avatar.height]).toEqual([40, 40])
      expect(parseFloat(await css(blocks.nth(0), "border-top-left-radius"))).toBeGreaterThanOrEqual(20)
      const line = await box(blocks.nth(1))
      expect([line.width, line.height]).toEqual([160, 16])
      expect(await css(blocks.nth(1), "border-top-left-radius")).toBe("6px")
      expect(await css(blocks.nth(1), "background-color")).toBe(await resolveColor(page, "var(--muted)"))
    }
  })

  test("pulses, and stops under reduced motion while the block stays", async ({ page }) => {
    await page.goto(sink)
    const block = variant(page, "demo").locator("[data-slot=skeleton]").first()
    expect(await css(block, "animation-name")).toBe("pulse")
    expect(await css(block, "animation-iteration-count")).toBe("infinite")
    await page.emulateMedia({ reducedMotion: "reduce" })
    expect(await css(block, "animation-name")).toBe("none")
    await expect(block).toBeVisible()
    expect(await css(block, "opacity")).toBe("1")
  })

  test("is hidden from a screen reader, every block of every example", async ({ page }) => {
    await page.goto(sink)
    const blocks = await page.locator("[data-slot=skeleton]").all()
    expect(blocks.length).toBeGreaterThan(15)
    for (const block of blocks) await expect(block).toHaveAttribute("aria-hidden", "true")
  })

  test("swaps to the loaded content without moving what is under it", { tag: "@enhancement" }, async ({ page }) => {
    await page.goto(sink)
    const loaded = variant(page, "loaded")
    const button = loaded.getByRole("button")
    await button.scrollIntoViewIfNeeded()
    const before = await box(button)
    await button.click()
    await expect(loaded.locator("[data-slot=skeleton]")).toHaveCount(0)
    const after = await box(loaded.getByRole("button"))
    expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1)
  })

  test("keeps its shape with a GrayText outline under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto(sink)
    const block = variant(page, "demo").locator("[data-slot=skeleton]").nth(1)
    expect(await css(block, "outline-style")).toBe("solid")
    expect(await css(block, "outline-width")).toBe("1px")
    expect(await css(block, "outline-color")).toBe(await resolveColor(page, "GrayText"))
    expect((await box(block)).height).toBe(16)
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(sink)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
