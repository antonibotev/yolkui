import { expect, test, type Locator, type Page } from "@playwright/test"
import { css } from "./helpers"

// Color Picker in a real browser, what jsdom cannot do or measure: the area and its
// thumb, a real drag, the hue and alpha sliders (jsdom never shows their thumbs), the
// hex field, the presets, the picker in a Popover, a form, RTL, forced colors and
// 320px. The rest of its list is in tests/color-picker.test.tsx.

const sink = "/fixtures/color-picker/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const picker = (page: Page, name: string) => variant(page, name).locator("[data-slot=color-picker]").first()
const hex = (root: Locator) => root.getByRole("textbox", { name: "Hex color" })
const area = (root: Locator) => root.locator("[data-slot=color-picker-area]")
const areaThumb = (root: Locator) => root.getByRole("slider", { name: "Saturation and brightness" })

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
  await expect.poll(() => hex(picker(page, "demo")).evaluate((el) => Object.keys(el).some((key) => key.startsWith("__reactProps$")))).toBe(true)
}

test.describe("Color Picker", () => {
  test("draws a 256 by 160 area rounded 6 with a 16px thumb where the color is", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openIn(page)
    const root = picker(page, "demo")
    expect((await box(root)).width).toBe(256)
    const areaBox = await box(area(root))
    expect([areaBox.width, areaBox.height]).toEqual([256, 160])
    expect(await css(area(root), "border-top-left-radius")).toBe("6px")
    const thumb = await box(root.locator("[data-slot=color-picker-area-thumb]"))
    expect([thumb.width, thumb.height]).toEqual([16, 16])
    await expect(hex(root)).toHaveValue("#0ea5e9")
    // Saturation 94% across, brightness 91% up.
    expect((thumb.x + 8 - areaBox.x) / areaBox.width).toBeCloseTo(0.94, 1)
    expect(1 - (thumb.y + 8 - areaBox.y) / areaBox.height).toBeCloseTo(0.91, 1)
    await expect(areaThumb(root)).toHaveAttribute("aria-valuetext", "Saturation 94%, brightness 91%")
  })

  test("moves the color to a press in the area and follows a drag, with focus on the thumb", async ({ page }) => {
    await openIn(page)
    const root = picker(page, "demo")
    await root.scrollIntoViewIfNeeded()
    const areaBox = await box(area(root))
    await page.mouse.move(areaBox.x + areaBox.width * 0.5, areaBox.y + areaBox.height * 0.5)
    await page.mouse.down()
    await expect(areaThumb(root)).toHaveAttribute("aria-valuetext", "Saturation 50%, brightness 50%")
    await page.mouse.move(areaBox.x + areaBox.width * 0.25, areaBox.y + areaBox.height * 0.2, { steps: 4 })
    await page.mouse.up()
    await expect(areaThumb(root)).toHaveAttribute("aria-valuetext", "Saturation 25%, brightness 80%")
    await expect(areaThumb(root)).toBeFocused()
    await expect(hex(root)).not.toHaveValue("#0ea5e9")
  })

  test("stops the color at the area's edge when a drag leaves it", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "a mouse drag past the edge")
    await openIn(page)
    const root = picker(page, "demo")
    await root.scrollIntoViewIfNeeded()
    const areaBox = await box(area(root))
    await page.mouse.move(areaBox.x + 40, areaBox.y + 40)
    await page.mouse.down()
    await page.mouse.move(areaBox.x + areaBox.width + 80, areaBox.y - 60, { steps: 4 })
    await page.mouse.up()
    await expect(areaThumb(root)).toHaveAttribute("aria-valuetext", "Saturation 100%, brightness 100%")
  })

  test("moves by 1% with the arrow keys from the thumb, the hex following", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const root = picker(page, "demo")
    await areaThumb(root).focus()
    await page.keyboard.press("ArrowLeft")
    await page.keyboard.press("ArrowDown")
    await expect(areaThumb(root)).toHaveAttribute("aria-valuetext", "Saturation 93%, brightness 90%")
    await expect(hex(root)).not.toHaveValue("#0ea5e9")
    expect(await css(areaThumb(root), "outline-style")).toBe("solid")
  })

  test("changes the hue from its slider, which a reader hears in degrees", async ({ page, isMobile }) => {
    await openIn(page)
    const root = picker(page, "demo")
    const hue = root.getByRole("slider", { name: "Hue" })
    await expect(hue).toHaveAttribute("aria-valuetext", /°|degrees/)
    const track = await box(root.locator("[data-slot=color-picker-slider]").first())
    expect(Math.round(track.width)).toBe(256)
    const before = await hex(root).inputValue()
    await page.mouse.click(track.x + track.width * 0.1, track.y + track.height / 2)
    await expect(hex(root)).not.toHaveValue(before)
    if (isMobile) return
    const moved = await hex(root).inputValue()
    await hue.focus()
    await page.keyboard.press("ArrowRight")
    await expect(hex(root)).not.toHaveValue(moved)
  })

  test("reads a typed hex on Enter and puts the color back when the text is not one", async ({ page }) => {
    await openIn(page)
    const root = picker(page, "demo")
    await hex(root).fill("#f00")
    await hex(root).press("Enter")
    await expect(hex(root)).toHaveValue("#ff0000")
    expect((await root.evaluate((el) => getComputedStyle(el).getPropertyValue("--color-picker-color"))).trim().toLowerCase()).toMatch(/^(#ff0000(ff)?|rgba?\(255,\s*0,\s*0)/)
    await expect(areaThumb(root)).toHaveAttribute("aria-valuetext", "Saturation 100%, brightness 100%")
    await hex(root).fill("not a color")
    await hex(root).press("Enter")
    await expect(hex(root)).toHaveValue("#ff0000")
  })

  test("sets the color from a preset and marks it pressed, outlined", async ({ page }) => {
    await openIn(page)
    const root = picker(page, "presets")
    const presets = root.getByRole("group", { name: "Label colors" }).getByRole("button")
    const green = presets.filter({ hasText: "" }).nth(3)
    await green.click()
    await expect(green).toHaveAttribute("aria-pressed", "true")
    await expect(presets.locator('[aria-pressed="true"]').or(root.locator('[data-slot=color-picker-swatch-item][aria-pressed="true"]'))).toHaveCount(1)
    expect((await box(green)).width).toBe(24)
    expect(await css(green, "outline-style")).toBe("solid")
  })

  test("carries an alpha in the hex when the picker has an alpha slider", async ({ page }) => {
    await openIn(page)
    const root = picker(page, "alpha")
    await expect(hex(root)).toHaveValue("#8b5cf680")
    await expect(root.getByRole("slider", { name: "Alpha" })).toHaveAttribute("aria-valuetext", /50\s?%/)
  })

  test("opens in a Popover from a button that says the color", async ({ page }) => {
    await openIn(page)
    const section = variant(page, "popover")
    // By its tag: while the popover is open the rest of the page is hidden from the role tree.
    const trigger = section.locator("button").first()
    const said = (await trigger.innerText()).trim()
    expect(said).toMatch(/#[0-9a-f]{6}/i)
    await trigger.click()
    const root = page.getByRole("group", { name: "Accent color" })
    await expect(root).toBeVisible()
    await hex(root).fill("#00ff00")
    await hex(root).press("Enter")
    await expect(trigger).toContainText(/#00ff00/i)
  })

  test("fades once when disabled and changes nothing from the area", async ({ page }) => {
    await openIn(page)
    const root = picker(page, "disabled")
    await expect(root).toHaveAttribute("aria-disabled", "true")
    expect(await css(root, "opacity")).toBe("0.6")
    const before = await hex(root).inputValue()
    const areaBox = await box(area(root))
    await page.mouse.click(areaBox.x + 20, areaBox.y + 20)
    await expect(hex(root)).toHaveValue(before)
    await expect(hex(root)).toBeDisabled()
  })

  test("sends the hex under its name with the form", async ({ page }) => {
    await openIn(page)
    const hidden = variant(page, "form").locator('input[type=hidden][name="color"]')
    await expect(hidden).toHaveValue("#f43f5e")
  })

  test("keeps the area left to right on a right-to-left page, and turns the sliders round", async ({ page }) => {
    await openIn(page)
    const root = picker(page, "rtl")
    expect(await css(area(root), "direction")).toBe("ltr")
    expect(await css(root.locator("[data-slot=color-picker-slider]").first(), "direction")).toBe("rtl")
  })

  test("keeps its colors under forced colors, where the system would repaint them", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const root = picker(page, "demo")
    expect(await css(area(root), "forced-color-adjust")).toBe("none")
    expect(await css(area(root), "background-image")).not.toBe("none")
  })

  test("at 320px nothing scrolls sideways and the picker fits", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    const root = await box(picker(page, "demo"))
    expect(Math.round(root.x + root.width)).toBeLessThanOrEqual(320)
  })
})
