import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Input OTP in a real browser, what jsdom cannot do or measure: the boxes' size and
// gaps, typing that moves on, Backspace that goes back, a paste, the focus outline,
// disabled, read-only and invalid, RTL, forced colors and six boxes on a 320px phone.
// The rest of its list is in tests/input-otp.test.tsx.

const sink = "/fixtures/input-otp/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

const boxes = (page: Page, name: string) => variant(page, name).locator("[data-slot=input-otp-slot]")

test.describe("Input OTP", () => {
  test("draws 36px boxes 8 apart, each a field of its own rounded 8, with a hidden separator between the groups", async ({ page }) => {
    await openIn(page)
    const slots = boxes(page, "demo")
    expect(await slots.count()).toBe(6)
    const first = await box(slots.nth(0))
    const second = await box(slots.nth(1))
    expect([first.width, first.height]).toEqual([36, 36])
    expect(Math.round(second.x - (first.x + first.width))).toBe(8)
    expect(await css(slots.nth(0), "border-top-left-radius")).toBe("8px")
    expect(await css(slots.nth(0), "text-align")).toBe("center")
    await expect(variant(page, "demo").locator("[data-slot=input-otp-separator]")).toHaveAttribute("aria-hidden", "true")
    await expect(slots.nth(0)).toHaveAttribute("autocomplete", "one-time-code")
    await expect(slots.nth(0)).toHaveAttribute("inputmode", "numeric")
  })

  test("has three sizes: 32, 36 and 40 square", async ({ page }) => {
    await openIn(page)
    const sizes = new Set<number>()
    for (const group of await variant(page, "sizes").locator("[data-slot=input-otp]").all()) {
      const area = await box(group.locator("[data-slot=input-otp-slot]").first())
      expect(area.width).toBe(area.height)
      sizes.add(area.height)
    }
    expect([...sizes].sort()).toEqual([32, 36, 40])
  })

  test("moves on as each digit is typed, drops what is not a digit, and goes back with Backspace", async ({ page, isMobile }) => {
    test.skip(isMobile, "typed through a keyboard")
    await openIn(page)
    const slots = boxes(page, "demo")
    await slots.nth(0).focus()
    await page.keyboard.type("1a2")
    await expect(slots.nth(0)).toHaveValue("1")
    await expect(slots.nth(1)).toHaveValue("2")
    await expect(slots.nth(2)).toBeFocused()
    await page.keyboard.press("Backspace")
    await expect(slots.nth(1)).toBeFocused()
    await expect(slots.nth(1)).toHaveValue("")
    await page.keyboard.press("ArrowLeft")
    await expect(slots.nth(0)).toBeFocused()
  })

  test("fills every box from one paste and leaves out what the pattern refuses", async ({ page, isMobile, browserName }) => {
    test.skip(isMobile, "pasted through a keyboard event")
    test.skip(browserName === "firefox", "Firefox gives a paste event made in a test no clipboard data")
    await openIn(page)
    const slots = boxes(page, "demo")
    await slots.nth(0).focus()
    await slots.nth(0).evaluate((el) => {
      const data = new DataTransfer()
      data.setData("text/plain", "12-34 56")
      el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }))
    })
    for (const [index, digit] of ["1", "2", "3", "4", "5", "6"].entries()) await expect(slots.nth(index)).toHaveValue(digit)
    // Letters are let in where the pattern allows them.
    const letters = boxes(page, "alphanumeric")
    await letters.nth(0).focus()
    await page.keyboard.type("a1")
    await expect(letters.nth(0)).toHaveValue(/a/i)
    await expect(letters.nth(1)).toHaveValue("1")
  })

  test("shows the focus outline on the box that has focus", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openIn(page)
    const slot = boxes(page, "demo").nth(0)
    await slot.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(slot).toBeFocused()
    expect(await css(slot, "outline-style")).toBe("solid")
    expect(await css(slot, "outline-width")).toBe("2px")
    expect(await css(slot, "outline-color")).toBe(await resolveColor(page, "var(--ring)"))
  })

  test("fades a disabled code, keeps a read-only one readable on the muted fill, and rings an invalid one", async ({ page }) => {
    await openIn(page)
    const groups = variant(page, "states").locator("[data-slot=input-otp]")
    const disabled = groups.nth(0).locator("[data-slot=input-otp-slot]").first()
    await expect(disabled).toBeDisabled()
    const readOnly = groups.nth(1).locator("[data-slot=input-otp-slot]").first()
    await expect(readOnly).toHaveAttribute("readonly", "")
    expect(await css(readOnly, "background-color")).toBe(await resolveColor(page, "var(--muted)"))
    const invalid = groups.nth(2).locator("[data-slot=input-otp-slot]").first()
    await expect(invalid).toHaveAttribute("aria-invalid", "true")
    expect(await css(invalid, "box-shadow")).not.toBe(await css(boxes(page, "demo").nth(0), "box-shadow"))
  })

  test("keeps a code left to right inside right-to-left text", async ({ page }) => {
    await openIn(page)
    const slots = boxes(page, "rtl")
    expect((await box(slots.nth(0))).x).toBeLessThan((await box(slots.nth(1))).x)
  })

  test("keeps each box's edge under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const slot = boxes(page, "demo").nth(0)
    expect(await css(slot, "border-top-width")).toBe("1px")
    expect(await css(slot, "border-top-color")).not.toBe("rgba(0, 0, 0, 0)")
  })

  test("fits six boxes and their separator on a 320px phone, with 16px text so the page does not zoom", { tag: "@enhancement" }, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    const slots = boxes(page, "demo")
    const last = await box(slots.nth(5))
    expect(Math.round(last.x + last.width)).toBeLessThanOrEqual(320)
    expect(parseFloat(await css(slots.nth(0), "font-size"))).toBeGreaterThanOrEqual(16)
  })
})
