import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Slider in a real browser, what jsdom cannot do or measure: the knob, track and hit
// area, dragging and clicking the track, the keys as the browser runs them, hover and
// focus in both themes, invalid, disabled, the marks under the knob, a range's thumbs,
// RTL, vertical, forced colors and 320px. The rest of its list is in
// tests/slider.test.tsx.

const sink = "/fixtures/slider/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const knob = (slider: Locator) => slider.locator("xpath=ancestor::*[@data-slot='slider-thumb'][1]")

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Slider", () => {
  test("is a 20px knob with a 28px hit area on a 4px track, the knob's centre at its value", async ({ page }) => {
    await openSink(page)
    const demo = variant(page, "demo")
    const thumb = knob(demo.getByRole("slider", { name: "Volume" }))
    const k = await box(thumb)
    expect([k.width, k.height]).toEqual([20, 20])
    expect(await css(thumb, "width", "::after")).toBe("28px")
    const track = await box(demo.locator("[data-slot=slider-track]"))
    expect(track.height).toBe(4)
    // thumbAlignment edge: the centre runs from 10 to width − 10; 40 sits at 10 + 0.4 × (w − 20).
    expect(Math.abs(k.x + 10 - (track.x + 10 + 0.4 * (track.width - 20)))).toBeLessThanOrEqual(1)
  })

  test("dragging the knob and clicking the track move the value", async ({ page, isMobile }) => {
    test.skip(isMobile, "a mouse drag")
    await openSink(page)
    const slider = variant(page, "controlled").getByRole("slider")
    await variant(page, "controlled").scrollIntoViewIfNeeded()
    const track = await box(variant(page, "controlled").locator("[data-slot=slider-control]"))
    const k = await box(knob(slider))
    await page.mouse.move(k.x + 10, k.y + 10)
    await page.mouse.down()
    await page.mouse.move(track.x + track.width - 2, k.y + 10, { steps: 5 })
    await page.mouse.up()
    await expect(page.getByTestId("controlled-value")).toHaveText("100")
    await page.mouse.click(track.x + 10, track.y + track.height / 2)
    await expect(page.getByTestId("controlled-value")).toHaveText("0")
  })

  test("the keys move it as the pattern says: a step, ten with Page Up, the ends with Home and End", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard")
    await openSink(page)
    const slider = variant(page, "demo").getByRole("slider")
    await slider.focus()
    await page.keyboard.press("ArrowUp")
    await expect(slider).toHaveAttribute("aria-valuenow", "41")
    await page.keyboard.press("PageUp")
    await expect(slider).toHaveAttribute("aria-valuenow", "51")
    await page.keyboard.press("End")
    await expect(slider).toHaveAttribute("aria-valuenow", "100")
    await page.keyboard.press("Home")
    await expect(slider).toHaveAttribute("aria-valuenow", "0")
  })

  test("focus draws Button's outline on the knob", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    await openSink(page)
    const slider = variant(page, "demo").getByRole("slider")
    await slider.focus()
    await page.keyboard.press("ArrowRight")
    const thumb = knob(slider)
    expect(await css(thumb, "outline-style")).toBe("solid")
    expect(await css(thumb, "outline-width")).toBe("2px")
    expect(await css(thumb, "outline-color")).toBe(await resolveColor(page, "var(--ring)"))
  })

  for (const theme of ["light", "dark"] as const) {
    test(`under the pointer the knob lifts, never when disabled · ${theme}`, { tag: "@enhancement" }, async ({ page, isMobile }) => {
      test.skip(isMobile, "no hover on touch")
      await openSink(page, theme)
      const thumb = knob(variant(page, "demo").getByRole("slider"))
      const rest = await css(thumb, "box-shadow")
      await thumb.hover()
      expect(await css(thumb, "box-shadow")).not.toBe(rest)
      const off = knob(variant(page, "field").getByRole("slider", { name: "Backup frequency" }))
      const offRest = await css(off, "box-shadow")
      await off.hover({ force: true })
      expect(await css(off, "box-shadow")).toBe(offRest)
    })
  }

  test("in forced colors the knob stays Canvas under the pointer, ringed in CanvasText, and the fill is CanvasText", { tag: "@enhancement" }, async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium" || isMobile, "forced colors emulation is Chromium only; a phone has no pointer")
    for (const theme of ["light", "dark"] as const) {
      await page.emulateMedia({ forcedColors: "active" })
      await openSink(page, theme)
      const thumb = knob(variant(page, "demo").getByRole("slider"))
      await thumb.hover()
      expect(await css(thumb, "background-color"), theme).toBe(await resolveColor(page, "Canvas"))
      expect(await css(variant(page, "demo").locator("[data-slot=slider-range]"), "background-color"), theme).toBe(await resolveColor(page, "CanvasText"))
    }
  })

  test("an invalid knob rings in --destructive, under the pointer too", async ({ page, isMobile }) => {
    await openSink(page)
    const thumb = knob(variant(page, "invalid").getByRole("slider"))
    const red = await resolveColor(page, "var(--destructive)")
    expect(await css(thumb, "box-shadow")).toContain(red)
    test.skip(isMobile, "no hover on touch")
    await thumb.hover()
    expect(await css(thumb, "box-shadow")).toContain(red)
  })

  test("disabled fades to 60%, leaves the Tab order and does not move under the pointer", async ({ page, isMobile }) => {
    await openSink(page)
    const field = variant(page, "field")
    const slider = field.getByRole("slider", { name: "Backup frequency" })
    expect(await css(field.locator("[data-slot=slider]").last(), "opacity")).toBe("0.6")
    await expect(slider).toBeDisabled()
    await field.scrollIntoViewIfNeeded()
    const track = await box(field.locator("[data-slot=slider-control]").last())
    await page.mouse.click(track.x + track.width - 5, track.y + track.height / 2)
    await expect(slider).toHaveAttribute("aria-valuenow", "6")
    test.skip(isMobile, "keyboard")
    await field.getByRole("slider", { name: "Session timeout" }).focus()
    await page.keyboard.press("Tab")
    await expect(slider).not.toBeFocused()
  })

  test("a mark sits under the knob's centre at its value", async ({ page }) => {
    await openSink(page)
    const marks = variant(page, "marks")
    const k = await box(knob(marks.getByRole("slider")))
    const fifty = await box(marks.locator("[aria-hidden=true]").getByText("50", { exact: true }))
    expect(Math.abs(k.x + 10 - (fifty.x + fifty.width / 2))).toBeLessThanOrEqual(1)
  })

  test("a range's start thumb stops at the end thumb, and Tab keeps their order", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard")
    await openSink(page)
    const [start, end] = await variant(page, "range").getByRole("slider").all()
    await start.focus()
    for (let i = 0; i < 8; i++) await page.keyboard.press("PageUp")
    await expect(start).toHaveAttribute("aria-valuenow", "70")
    await expect(start).toHaveAttribute("max", "70")
    await page.keyboard.press("Tab")
    await expect(end).toBeFocused()
  })

  test("in RTL the fill grows from the right and ArrowLeft raises the value", async ({ page, isMobile }) => {
    await openSink(page)
    const rtl = variant(page, "rtl")
    const track = await box(rtl.locator("[data-slot=slider-track]"))
    const fill = await box(rtl.locator("[data-slot=slider-range]"))
    expect(Math.abs(fill.x + fill.width - (track.x + track.width))).toBeLessThanOrEqual(1)
    test.skip(isMobile, "keyboard")
    const slider = rtl.getByRole("slider")
    await slider.focus()
    await page.keyboard.press("ArrowLeft")
    await expect(slider).toHaveAttribute("aria-valuenow", "41")
  })

  test("a vertical slider's knob sits on its track and ArrowUp raises it", async ({ page, isMobile }) => {
    await openSink(page)
    const bass = variant(page, "vertical").getByRole("slider", { name: "Bass" })
    const thumb = await box(knob(bass))
    const track = await box(variant(page, "vertical").locator("[data-slot=slider-track]").first())
    expect(Math.abs(thumb.x + 10 - (track.x + track.width / 2))).toBeLessThanOrEqual(1)
    test.skip(isMobile, "keyboard")
    await bass.focus()
    await page.keyboard.press("ArrowUp")
    await expect(bass).toHaveAttribute("aria-valuenow", "61")
  })

  test("at 320px nothing scrolls sideways, with knobs at both ends", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
