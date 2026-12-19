import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Date Input in a real browser, what jsdom cannot do or measure: its sizes, that it is
// Input's own surface and as wide as its date, real typing, the tint on the focused
// part, a press on the box, the label, the Field's error, a form, right to left,
// forced colors and 320px. The rest of its list is in tests/date-input.test.tsx.

const sink = "/fixtures/date-input/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const fieldOf = (variantLocator: Locator, index = 0) => variantLocator.locator("[data-slot=date-input]").nth(index)
const valueOf = (field: Locator) => field.locator("input[aria-hidden=true]")
const shown = (field: Locator) =>
  field.locator("[data-slot=date-input-segment]").evaluateAll((parts) => parts.map((part) => (part instanceof HTMLInputElement ? part.value || part.placeholder : part.textContent)).join(""))

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Date Input", () => {
  test("its heights match Button's sizes: 28, 32, 36, 40, and the pill is round", async ({ page }) => {
    await openSink(page)
    const fields = variant(page, "sizes").locator("[data-slot=date-input]")
    const heights = []
    for (const field of await fields.all()) heights.push((await box(field)).height)
    expect(heights).toEqual([28, 32, 36, 40, 36])
    expect(parseFloat(await css(fields.last(), "border-top-left-radius"))).toBeGreaterThanOrEqual(18)
  })

  test("it wears Input's surface, and its first part starts where Input's text starts", async ({ page }) => {
    await openSink(page)
    const input = variant(page, "beside-input").locator("[data-slot=input]")
    const field = fieldOf(variant(page, "beside-input"))
    for (const property of ["height", "border-top-left-radius", "background-color", "box-shadow", "font-size", "line-height", "padding-left"]) {
      expect(await css(field, property), property).toBe(await css(input, property))
    }
    // The first part's own 2px of padding sits on the field's padding, so the part starts on Input's text.
    // (Its digits sit in the middle of the part, which is as wide as its letters.)
    const digit = await field.getByRole("spinbutton").first().evaluate((part) => part.getBoundingClientRect().left + parseFloat(getComputedStyle(part).paddingLeft))
    const text = await input.locator("input").evaluate((el) => el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft))
    expect(Math.abs(digit - text)).toBeLessThanOrEqual(0.5)
  })

  test("it is as wide as its date and keeps that width while a date is typed", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "demo"))
    const empty = (await box(field)).width
    expect(empty).toBeLessThan(160)
    await field.getByRole("spinbutton").first().click()
    for (const digits of ["1", "1", "04", "20", "26"]) {
      await page.keyboard.type(digits)
      expect((await box(field)).width).toBe(empty)
    }
    await expect(valueOf(field)).toHaveValue("2026-11-04")
    expect(await shown(field)).toBe("11/04/2026")
    // Stretched on purpose, it fills its column.
    const stretched = fieldOf(variant(page, "full-width"))
    expect((await box(stretched)).width).toBeGreaterThan(empty * 2)
  })

  test("no part moves or changes width while a date is typed, one digit at a time", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "demo"))
    const boxes = () => field.locator("[data-slot=date-input-segment]").evaluateAll((parts) => parts.map((part) => [part.getBoundingClientRect().left, part.getBoundingClientRect().width]))
    const empty = await boxes()
    await field.getByRole("spinbutton").first().click()
    for (const digit of "11042026") {
      await page.keyboard.type(digit)
      expect(await boxes()).toEqual(empty)
    }
  })

  for (const theme of ["light", "dark"] as const) {
    test(`the focused part wears the selection tint and the field Input's focus outline · ${theme}`, async ({ page }) => {
      await openSink(page, theme)
      const field = fieldOf(variant(page, "demo"))
      const month = field.getByRole("spinbutton").first()
      expect(await css(month, "background-color")).toBe("rgba(0, 0, 0, 0)")
      await month.focus()
      const tint = theme === "light" ? "var(--info-subtle)" : "color-mix(in oklab, var(--info) 15%, transparent)"
      expect(await css(month, "background-color")).toBe(await resolveColor(page, tint))
      expect(await css(month, "caret-color")).toBe("rgba(0, 0, 0, 0)")
      expect(await css(field, "outline-style")).toBe("solid")
      expect(await css(field, "outline-width")).toBe("2px")
      expect(await css(field, "outline-color")).toBe(await resolveColor(page, "var(--ring)"))
      // Tab selects the part's text: the browser's selection colour must not sit on top of the tint.
      const filled = fieldOf(variant(page, "beside-input")).getByRole("spinbutton").first()
      await page.locator("section[data-variant=beside-input] [data-slot=input] input").focus()
      await page.keyboard.press("Tab")
      await expect(filled).toBeFocused()
      expect(await css(filled, "background-color", "::selection")).toBe("rgba(0, 0, 0, 0)")
    })
  }

  test("a press on the box goes to the nearest part, and the label to the first", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "full-width"))
    const size = await box(field)
    await field.click({ position: { x: size.width - 8, y: size.height / 2 } })
    await expect(field.getByRole("spinbutton").last()).toBeFocused()
    await field.click({ position: { x: 3, y: size.height / 2 } })
    await expect(field.getByRole("spinbutton").first()).toBeFocused()
    await variant(page, "demo").getByText("Start date").click()
    await expect(fieldOf(variant(page, "demo")).getByRole("spinbutton").first()).toBeFocused()
  })

  test("a date out of range turns the field red on blur, with the browser's own message", async ({ page }) => {
    await openSink(page)
    const range = variant(page, "range")
    const field = fieldOf(range)
    await field.getByRole("spinbutton", { name: /^year/ }).focus()
    await page.keyboard.press("ArrowUp")
    await expect(range.getByRole("alert")).toHaveCount(0)
    await page.keyboard.press("Tab")
    await expect(range.getByRole("alert")).not.toBeEmpty()
    await expect(field).toHaveAttribute("data-invalid", "")
    expect(await css(field, "box-shadow")).toContain(await resolveColor(page, "var(--destructive)"))
    await field.getByRole("spinbutton", { name: /^year/ }).focus()
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Tab")
    await expect(range.getByRole("alert")).toHaveCount(0)
  })

  test("an unavailable date shows its message on blur", async ({ page }) => {
    await openSink(page)
    const unavailable = variant(page, "unavailable")
    await fieldOf(unavailable).getByRole("spinbutton", { name: /^day/ }).focus()
    await page.keyboard.press("ArrowDown")
    // Tab goes on to the year, still inside the field: nothing is checked until focus leaves it.
    await page.keyboard.press("Tab")
    await expect(unavailable.getByRole("alert")).toHaveCount(0)
    await page.keyboard.press("Tab")
    await expect(unavailable.getByRole("alert")).toHaveText("This date isn't available.")
  })

  test("a form gets the ISO dates, stops on a date typed halfway, and Enter submits it", async ({ page }) => {
    await openSink(page)
    const form = variant(page, "form")
    const checkOut = fieldOf(form, 1)
    await form.getByRole("button", { name: "Book" }).click()
    await expect(form.getByText(/^Sent/)).toHaveCount(0)
    await checkOut.getByRole("spinbutton").first().click()
    await page.keyboard.type("1105")
    await page.keyboard.press("Enter")
    await expect(form.getByText(/^Sent/)).toHaveCount(0)
    // The browser points at the field, and focus lands on the part still empty.
    await expect(checkOut.getByRole("spinbutton", { name: /^year/ })).toBeFocused()
    await page.keyboard.type("2026")
    await page.keyboard.press("Enter")
    await expect(form.getByText("Sent checkIn=2026-11-02, checkOut=2026-11-05")).toBeVisible()
    await form.getByRole("button", { name: "Reset" }).click()
    expect(await shown(checkOut)).toBe("mm/dd/yyyy")
    expect(await shown(fieldOf(form, 0))).toBe("11/02/2026")
  })

  test("an Arabic date starts on the right with the day, and ArrowLeft moves to the next part", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "rtl"))
    const parts = field.getByRole("spinbutton")
    const [first, second, third] = [await box(parts.nth(0)), await box(parts.nth(1)), await box(parts.nth(2))]
    expect(first.x).toBeGreaterThan(second.x)
    expect(second.x).toBeGreaterThan(third.x)
    await expect(parts.nth(0)).toHaveValue("02")
    await parts.nth(0).focus()
    await page.keyboard.press("ArrowLeft")
    await expect(parts.nth(1)).toBeFocused()
    // The field sits at the start of its right-to-left column.
    const column = await box(variant(page, "rtl"))
    const size = await box(field)
    expect(Math.abs(size.x + size.width - (column.x + column.width))).toBeLessThanOrEqual(1)
  })

  test("a disabled field fades and refuses the pointer; a read-only one sits on the muted fill", async ({ page }) => {
    await openSink(page)
    const states = variant(page, "states")
    expect(await css(fieldOf(states, 2), "opacity")).toBe("0.6")
    expect(await css(fieldOf(states, 2), "cursor")).toBe("not-allowed")
    expect(await css(fieldOf(states, 1), "background-color")).toBe(await resolveColor(page, "var(--muted)"))
    const readOnly = fieldOf(states, 1).getByRole("spinbutton").first()
    await readOnly.focus()
    expect(await css(readOnly, "background-color")).toBe("rgba(0, 0, 0, 0)")
  })

  test("on a phone the text is 16px and the parts ask for a number pad", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openSink(page)
    const field = fieldOf(variant(page, "demo"))
    expect(await css(field.getByRole("spinbutton").first(), "font-size")).toBe("16px")
    await expect(field.getByRole("spinbutton").first()).toHaveAttribute("inputmode", "numeric")
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })

  test.describe("forced colors", () => {
    test.use({ forcedColors: "active", colorScheme: "light" })
    test("the field keeps an edge and the focused part takes the system's selection colours", async ({ page }) => {
      await openSink(page)
      const field = fieldOf(variant(page, "beside-input"))
      expect(await css(field, "border-top-width")).toBe("1px")
      const month = field.getByRole("spinbutton").first()
      await month.focus()
      expect(await css(month, "background-color")).toBe(await resolveColor(page, "Highlight"))
      expect(await css(month, "color")).toBe(await resolveColor(page, "HighlightText"))
    })
  })
})
