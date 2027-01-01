import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Input Group in a real browser, what jsdom cannot do or measure: heights, where the
// addons sit whatever their order (and in RTL), a click on the padding, the button's
// colours and focus, the focus outline, invalid, hover, forced colors and 320px. The
// rest of its list is in tests/input-group.test.tsx.

const sink = "/fixtures/input-group/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const group = (field: Locator) => field.locator("xpath=ancestor::*[@data-slot='input-group'][1]")

async function openSink(page: Page, mode: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("mode", t), mode)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.mode === t, mode)
}

test.describe("Input Group", () => {
  test("its heights match Button's sizes: 28, 32, 36, 40, and the pill is round", async ({ page }) => {
    await openSink(page)
    const groups = variant(page, "sizes").locator("[data-slot=input-group]")
    const heights = []
    for (const g of await groups.all()) heights.push((await box(g)).height)
    expect(heights).toEqual([28, 32, 36, 40, 36])
    // rounded-full is calc(infinity * 1px), which Chromium writes as a huge number.
    expect(parseFloat(await css(groups.last(), "border-top-left-radius"))).toBeGreaterThanOrEqual(18)
  })

  test("an icon at the start, at every size and in the pill, sits as far from the end as from the top and bottom", async ({ page }) => {
    await openSink(page)
    for (const g of await variant(page, "sizes").locator("[data-slot=input-group]").all()) {
      const [area, icon] = [await box(g), await box(g.locator("svg"))]
      expect(icon.x - area.x, `${area.height} tall`).toBeCloseTo(icon.y - area.y, 0)
    }
  })

  test("an icon button at the end sits as far from it as from the top and bottom", async ({ page }) => {
    await openSink(page)
    const copy = variant(page, "addons").getByRole("button", { name: "Copy" })
    const [area, glyph] = [await box(group(copy)), await box(copy.locator("svg"))]
    expect(area.x + area.width - (glyph.x + glyph.width)).toBeCloseTo(glyph.y - area.y, 0)
  })

  test("an addon written after the field still sits at its start, and inline-end at the end", async ({ page }) => {
    await openSink(page)
    const field = variant(page, "addons").getByRole("textbox", { name: "Workspace address" })
    const start = await box(variant(page, "addons").getByText("https://"))
    const end = await box(variant(page, "addons").getByText(".app"))
    const input = await box(field)
    expect(start.x + start.width).toBeLessThanOrEqual(input.x + 1)
    expect(end.x).toBeGreaterThanOrEqual(input.x + input.width - 1)
  })

  test("in RTL the start addon is on the right and the end button on the left", async ({ page }) => {
    await openSink(page)
    const rtl = variant(page, "rtl")
    const input = await box(rtl.getByRole("textbox"))
    expect((await box(rtl.getByText("https://"))).x).toBeGreaterThanOrEqual(input.x + input.width - 1)
    expect((await box(rtl.getByRole("button"))).x + (await box(rtl.getByRole("button"))).width).toBeLessThanOrEqual(input.x + 1)
  })

  test("a click on an icon or the padding focuses the field and shows the outline on the group", async ({ page }) => {
    await openSink(page)
    const field = variant(page, "addons").getByRole("textbox", { name: "Search components" })
    // The icon takes no pointer events; the click lands on its addon.
    await variant(page, "addons").locator("[data-slot=input-group-addon]").first().click()
    await expect(field).toBeFocused()
    expect(await css(group(field), "outline-style")).toBe("solid")
    expect(await css(group(field), "outline-color")).toBe(await resolveColor(page, "var(--ring)"))
  })

  test("a click on the copy button keeps focus in the field", async ({ page }) => {
    await openSink(page)
    const field = variant(page, "addons").getByRole("textbox", { name: "Install command" })
    await field.click()
    await variant(page, "addons").getByRole("button", { name: "Copy" }).click()
    await expect(field).toBeFocused()
  })

  test("Tab reaches the button, which shows its own outline and --foreground", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard")
    await openSink(page)
    await variant(page, "addons").getByRole("textbox", { name: "Install command" }).focus()
    await page.keyboard.press("Tab")
    const copy = variant(page, "addons").getByRole("button", { name: "Copy" })
    await expect(copy).toBeFocused()
    expect(await css(copy, "outline-style")).toBe("solid")
    // Button's colour moves over 150ms; the outline is at once.
    const foreground = await resolveColor(page, "var(--foreground)")
    await expect.poll(() => css(copy, "color")).toBe(foreground)
  })

  for (const mode of ["light", "dark"] as const) {
    test(`under the pointer the button turns --foreground and never fills · ${mode}`, async ({ page, isMobile }) => {
      test.skip(isMobile, "no hover on touch")
      await openSink(page, mode)
      const copy = variant(page, "addons").getByRole("button", { name: "Copy" })
      expect(await css(copy, "color")).toBe(await resolveColor(page, "var(--input-action)"))
      await copy.hover()
      // Button's colour moves over 150ms.
      const foreground = await resolveColor(page, "var(--foreground)")
      await expect.poll(() => css(copy, "color")).toBe(foreground)
      expect(await css(copy, "background-color")).toBe("rgba(0, 0, 0, 0)")
    })
  }

  test("an invalid group rings in --destructive and its outline turns red on focus", async ({ page }) => {
    await openSink(page)
    const field = variant(page, "invalid").getByRole("textbox", { name: "Domain" })
    const red = await resolveColor(page, "var(--destructive)")
    expect(await css(group(field), "box-shadow")).toContain(red)
    await field.focus()
    expect(await css(group(field), "outline-color")).toBe(red)
  })

  test("the controlled field empties from its clear button and keeps focus", async ({ page }) => {
    await openSink(page)
    const field = variant(page, "controlled").getByRole("textbox")
    await field.click()
    await variant(page, "controlled").getByRole("button", { name: "Clear workspace" }).click()
    await expect(field).toHaveValue("")
    await expect(field).toBeFocused()
  })

  test("in forced colors every group keeps a CanvasText edge, a disabled one GrayText", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const rest = group(variant(page, "addons").getByRole("textbox", { name: "Search components" }))
    expect(await css(rest, "border-top-style")).toBe("solid")
    const disabled = group(variant(page, "disabled").getByRole("textbox"))
    expect(await css(disabled, "border-top-color")).toBe(await resolveColor(page, "GrayText"))
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
