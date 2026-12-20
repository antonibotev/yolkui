import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Date Picker in a real browser, what jsdom cannot do or measure: where its button sits,
// that the field matches a Date Input and an Input beside it, where the calendar opens,
// focus as it opens and closes, real typing and picking, right to left, a phone,
// forced colors and 320px. The rest of its list is in tests/date-picker.test.tsx.

const sink = "/fixtures/date-picker/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const fieldOf = (variantLocator: Locator, index = 0) => variantLocator.locator("[data-slot=date-input]").nth(index)
const triggerOf = (field: Locator) => field.locator("[data-date-picker-trigger]")
const valueOf = (field: Locator) => field.locator("input[aria-hidden=true]")

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

async function openCalendar(page: Page, field: Locator) {
  await triggerOf(field).click()
  const dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  // Measured once its opening has finished.
  await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
  return dialog
}

test.describe("Date Picker", () => {
  test("its heights match Button's sizes, and the button sits inside the field's end", async ({ page }) => {
    await openSink(page)
    const fields = variant(page, "sizes").locator("[data-slot=date-input]")
    const heights = []
    for (const field of await fields.all()) heights.push((await box(field)).height)
    expect(heights).toEqual([28, 32, 36, 40, 36])
    const field = fields.nth(2)
    const [surface, button, year] = [await box(field), await box(triggerOf(field)), await box(field.getByRole("spinbutton").last())]
    expect(button.width).toBe(20)
    expect(button.height).toBe(20)
    // 8 from the field's end, 6 after the year's box, in the middle of its height.
    expect(Math.round(surface.x + surface.width - (button.x + button.width))).toBe(8)
    expect(Math.round(button.x - (year.x + year.width))).toBe(6)
    expect(Math.abs(button.y + button.height / 2 - (surface.y + surface.height / 2))).toBeLessThanOrEqual(0.5)
    expect((await box(triggerOf(field).locator("svg"))).width).toBe(14)
  })

  test("it is a Date Input with a button: the same surface and the same date, on Input's text start", async ({ page }) => {
    await openSink(page)
    const row = variant(page, "beside-fields")
    const [input, alone, picker] = [row.locator("[data-slot=input]"), fieldOf(row, 0), fieldOf(row, 1)]
    for (const property of ["height", "border-top-left-radius", "background-color", "box-shadow", "font-size", "padding-left"]) {
      expect(await css(picker, property), property).toBe(await css(alone, property))
      expect(await css(picker, property), property).toBe(await css(input, property))
    }
    const starts = async (field: Locator) => (await box(field.getByRole("spinbutton").first())).x
    expect(await starts(picker)).toBe(await starts(alone))
    // The picker is wider than the date alone by its button (20, with 4 around it) and the 4 before it, less the 8 of end padding it gives up.
    expect(Math.round((await box(picker)).width - (await box(alone)).width)).toBe(24)
  })

  test("the calendar opens under the field's start, 6 below it, with focus on the picked day", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "stays-open"))
    // Room below it, or the calendar would flip above the field.
    await field.evaluate((el) => el.scrollIntoView({ block: "start" }))
    const dialog = await openCalendar(page, field)
    const [surface, popup] = [await box(field), await box(dialog)]
    expect(Math.abs(popup.x - surface.x)).toBeLessThanOrEqual(0.5)
    expect(Math.round(popup.y - (surface.y + surface.height))).toBe(6)
    await expect(dialog.getByRole("button", { name: /November 2, 2026, selected/ })).toBeFocused()
    await expect(triggerOf(field)).toHaveAttribute("aria-expanded", "true")
  })

  test("the field keeps its width while the calendar opens and closes", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "sizes"), 2)
    const closed = await box(field)
    // Watched on every frame: the guards a Popover puts around its button stay while the calendar fades out.
    await field.evaluate((el) => {
      const seen = new Set<number>()
      ;(window as unknown as { widths: Set<number> }).widths = seen
      const watch = () => {
        // To a hundredth of a pixel: Firefox gives the same width back with a different last digit.
        seen.add(Math.round(el.getBoundingClientRect().width * 100))
        requestAnimationFrame(watch)
      }
      watch()
    })
    const dialog = await openCalendar(page, field)
    await triggerOf(field).click()
    await expect(dialog).toBeHidden()
    expect(await page.evaluate(() => [...(window as unknown as { widths: Set<number> }).widths])).toEqual([Math.round(closed.width * 100)])
  })

  test("typing and picking write the same date: type it, see it in the calendar, pick another, see it in the field", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "demo"))
    await field.getByRole("spinbutton").first().click()
    await page.keyboard.type("03152031")
    await expect(valueOf(field)).toHaveValue("2031-03-15")
    const dialog = await openCalendar(page, field)
    await expect(dialog.getByText("March 2031")).toBeVisible()
    await dialog.getByRole("button", { name: /March 20, 2031/ }).click()
    await expect(dialog).toBeHidden()
    await expect(valueOf(field)).toHaveValue("2031-03-20")
    await expect(field.getByRole("spinbutton", { name: /^day/ })).toHaveValue("20")
    await expect(triggerOf(field)).toBeFocused()
  })

  test("the keyboard alone: Alt+ArrowDown opens, arrows move, Enter picks, Escape closes back to the button", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "stays-open"))
    await field.getByRole("spinbutton").first().focus()
    await page.keyboard.press("Alt+ArrowDown")
    const dialog = page.getByRole("dialog")
    await expect(dialog.getByRole("button", { name: /November 2, 2026/ })).toBeFocused()
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("Enter")
    await expect(valueOf(field)).toHaveValue("2026-11-03")
    await expect(dialog).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    await expect(triggerOf(field)).toBeFocused()
  })

  test("days outside min and max and the unavailable ones cannot be picked", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "range"))
    const dialog = await openCalendar(page, field)
    await expect(dialog.getByRole("button", { name: /November 7, 2026/ })).toBeDisabled()
    await dialog.getByRole("button", { name: /November 12, 2026/ }).click()
    await expect(valueOf(field)).toHaveValue("2026-11-12")
  })

  test("the month and year lists of a date of birth jump decades", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "dropdown"))
    const dialog = await openCalendar(page, field)
    await expect(dialog.getByText("May 1990")).toBeAttached()
    await expect(dialog.getByRole("button", { name: /May 12, 1990, selected/ })).toBeFocused()
    expect(await dialog.getByRole("combobox").count()).toBe(2)
  })

  test("a read-only field's button opens nothing, and a disabled field takes no Tab stop", async ({ page, browserName }) => {
    // Safari's Tab goes past buttons unless the system setting says otherwise; Option with it stops on each.
    const tab = browserName === "webkit" ? "Alt+Tab" : "Tab"
    await openSink(page)
    const states = variant(page, "states")
    await triggerOf(fieldOf(states, 1)).click({ force: true })
    await expect(page.getByRole("dialog")).toBeHidden()
    await fieldOf(states, 1).getByRole("spinbutton").last().focus()
    await page.keyboard.press(tab)
    await expect(triggerOf(fieldOf(states, 1))).toBeFocused()
    await page.keyboard.press(tab)
    expect(await fieldOf(states, 2).evaluate((el) => el.contains(document.activeElement))).toBe(false)
  })

  test("an Arabic field puts its button at the left end, and the calendar hangs from its right edge", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "rtl"))
    const [surface, button] = [await box(field), await box(triggerOf(field))]
    expect(button.x - surface.x).toBe(8)
    const dialog = await openCalendar(page, field)
    const popup = await box(dialog)
    expect(Math.abs(popup.x + popup.width - (surface.x + surface.width))).toBeLessThanOrEqual(0.5)
    await expect(dialog).toHaveAccessibleName("اختر تاريخًا")
  })

  for (const theme of ["light", "dark"] as const) {
    test(`the button is quiet at rest and darkens under the pointer and on focus · ${theme}`, async ({ page }) => {
      await openSink(page, theme)
      const button = triggerOf(fieldOf(variant(page, "demo")))
      expect(await css(button, "background-color")).toBe("rgba(0, 0, 0, 0)")
      const rest = await css(button, "color")
      expect(rest).toBe(await resolveColor(page, "var(--input-action)"))
      await button.focus()
      await expect.poll(() => css(button, "color")).toBe(await resolveColor(page, "var(--foreground)"))
      expect(await css(button, "outline-style")).toBe("solid")
    })
  }

  test("on a phone the calendar fits the screen and its days are easy to hit", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openSink(page)
    const dialog = await openCalendar(page, fieldOf(variant(page, "demo")))
    const popup = await box(dialog)
    expect(popup.x).toBeGreaterThanOrEqual(0)
    expect(popup.x + popup.width).toBeLessThanOrEqual(390)
    expect((await box(dialog.locator("tbody button").first())).height).toBeGreaterThanOrEqual(32)
  })

  test("at 320px nothing scrolls sideways, closed or open", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await openCalendar(page, fieldOf(variant(page, "demo")))
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })

  test.describe("forced colors", () => {
    test.use({ forcedColors: "active", colorScheme: "light" })
    test("the field and the open calendar keep their edges", async ({ page }) => {
      await openSink(page)
      const field = fieldOf(variant(page, "stays-open"))
      expect(await css(field, "border-top-width")).toBe("1px")
      const dialog = await openCalendar(page, field)
      expect(parseFloat(await css(dialog, "border-top-width")) + parseFloat(await css(dialog, "outline-width"))).toBeGreaterThanOrEqual(1)
    })
  })
})

test.describe("Date Range Picker", () => {
  const parts = (field: Locator) => field.getByRole("spinbutton")
  const places = async (field: Locator) => Promise.all((await parts(field).all()).map(async (part) => [(await box(part)).x, (await box(part)).width]))

  test("its heights match Button's sizes, and both dates, the dash and the button sit on one line", async ({ page }) => {
    await openSink(page)
    const fields = variant(page, "date-range-sizes").locator("[role=group]")
    const heights = []
    for (const field of await fields.all()) heights.push((await box(field)).height)
    expect(heights).toEqual([28, 32, 36, 40, 36, 36])
    const field = fields.nth(2)
    const centres = new Set<number>()
    for (const part of await parts(field).all()) centres.add(Math.round((await box(part)).y + (await box(part)).height / 2))
    const [surface, dash, button] = [await box(field), await box(field.locator("[data-slot=date-range-separator]")), await box(triggerOf(field))]
    centres.add(Math.round(dash.y + dash.height / 2))
    centres.add(Math.round(button.y + button.height / 2))
    expect([...centres]).toEqual([Math.round(surface.y + surface.height / 2)])
    expect(Math.round(surface.x + surface.width - (button.x + button.width))).toBe(8)
    // The dash has the same room on both sides.
    const [year, month] = [await box(parts(field).nth(2)), await box(parts(field).nth(3))]
    expect(Math.abs(dash.x - (year.x + year.width) - (month.x - (dash.x + dash.width)))).toBeLessThanOrEqual(1)
  })

  test("nothing in the field moves while either date is typed", async ({ page }) => {
    await openSink(page)
    const field = variant(page, "date-range-sizes").locator("[role=group]").nth(2)
    const before = await places(field)
    const width = (await box(field)).width
    await parts(field).first().click()
    for (const digit of "11022026") {
      await page.keyboard.type(digit)
      expect(await places(field)).toEqual(before)
    }
    await parts(field).nth(3).click()
    for (const digit of "11092026") {
      await page.keyboard.type(digit)
      expect(await places(field)).toEqual(before)
    }
    expect((await box(field)).width).toBe(width)
    await expect(valueOf(field).first()).toHaveValue("2026-11-02")
    await expect(valueOf(field).last()).toHaveValue("2026-11-09")
  })

  test("the field wears the focus ring whichever date holds the focus", async ({ page }) => {
    await openSink(page)
    const field = variant(page, "date-range-sizes").locator("[role=group]").nth(2)
    expect(await css(field, "outline-style")).toBe("none")
    await parts(field).first().focus()
    const onStart = [await css(field, "outline-style"), await css(field, "outline-width"), await css(field, "outline-color")]
    expect(onStart.slice(0, 2)).toEqual(["solid", "2px"])
    await parts(field).nth(4).focus()
    expect([await css(field, "outline-style"), await css(field, "outline-width"), await css(field, "outline-color")]).toEqual(onStart)
  })

  test("the calendar opens under the field's start with two months side by side", async ({ page, isMobile }) => {
    test.skip(isMobile, "on a phone the months stack")
    await openSink(page)
    const field = fieldOf(variant(page, "date-range"))
    await field.evaluate((el) => el.scrollIntoView({ block: "start" }))
    const dialog = await openCalendar(page, field)
    const [surface, popup] = [await box(field), await box(dialog)]
    expect(Math.abs(popup.x - surface.x)).toBeLessThanOrEqual(0.5)
    expect(Math.round(popup.y - (surface.y + surface.height))).toBe(6)
    const [first, second] = [await box(dialog.getByRole("grid").first()), await box(dialog.getByRole("grid").last())]
    expect(Math.round(first.y)).toBe(Math.round(second.y))
    expect(second.x).toBeGreaterThan(first.x + first.width)
    await expect(dialog.getByRole("button", { name: /November 2, 2026/ })).toBeFocused()
  })

  test("the first pick keeps the dates, the pointer previews the range, the second pick writes it and closes", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "date-range"))
    await field.evaluate((el) => el.scrollIntoView({ block: "start" }))
    const dialog = await openCalendar(page, field)
    await dialog.getByRole("button", { name: /November 12, 2026/ }).click()
    await expect(valueOf(field).first()).toHaveValue("2026-11-02")
    await dialog.getByRole("button", { name: /November 18, 2026/ }).hover()
    await expect(dialog.locator("[data-range-middle=true]")).toHaveCount(5)
    await dialog.getByRole("button", { name: /November 20, 2026/ }).click()
    await expect(dialog).toBeHidden()
    await expect(valueOf(field).first()).toHaveValue("2026-11-12")
    await expect(valueOf(field).last()).toHaveValue("2026-11-20")
    await expect(triggerOf(field)).toBeFocused()
  })

  test("Escape drops a half-picked range first, then closes back to the button", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "date-range"))
    await field.evaluate((el) => el.scrollIntoView({ block: "start" }))
    const dialog = await openCalendar(page, field)
    await dialog.getByRole("button", { name: /November 12, 2026/ }).click()
    await page.keyboard.press("Escape")
    await expect(dialog).toBeVisible()
    await expect(dialog.locator("[data-range-middle=true]")).toHaveCount(6)
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    await expect(triggerOf(field)).toBeFocused()
    await expect(valueOf(field).last()).toHaveValue("2026-11-09")
  })

  test("the keyboard alone: arrows preview the range from the first pick, Enter ends it", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "date-range"))
    await field.evaluate((el) => el.scrollIntoView({ block: "start" }))
    await parts(field).first().focus()
    await page.keyboard.press("Alt+ArrowDown")
    const dialog = page.getByRole("dialog")
    await expect(dialog.getByRole("button", { name: /November 2, 2026/ })).toBeFocused()
    await page.keyboard.press("Enter")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowRight")
    await expect(dialog.locator("[data-range-middle=true]")).toHaveCount(7)
    await page.keyboard.press("Enter")
    await expect(dialog).toBeHidden()
    await expect(valueOf(field).last()).toHaveValue("2026-11-10")
  })

  test("a form shows why the pair is wrong and takes the fix", async ({ page }) => {
    await openSink(page)
    const section = variant(page, "date-range-form")
    const field = fieldOf(section)
    await parts(field).first().click()
    await page.keyboard.type("11202026")
    await parts(field).nth(3).click()
    await page.keyboard.type("11102026")
    await section.getByRole("button", { name: "Book" }).click()
    await expect(section.getByText("The end date is before the start date.")).toBeVisible()
    await expect(section.getByText(/^Sent/)).toHaveCount(0)
    await parts(field).nth(4).click()
    await page.keyboard.type("25")
    await section.getByRole("button", { name: "Book" }).click()
    await expect(section.getByText("Sent checkIn=2026-11-20, checkOut=2026-11-25")).toBeVisible()
    await expect(section.getByText("5 nights.")).toBeVisible()
  })

  test("an Arabic range starts on the right, with its button at the left end", async ({ page }) => {
    await openSink(page)
    const section = variant(page, "date-range-rtl")
    await section.evaluate((el) => el.setAttribute("dir", "rtl"))
    const field = fieldOf(section)
    const [surface, button, start, end] = [await box(field), await box(triggerOf(field)), await box(field.locator("input[data-type]").first()), await box(field.locator("input[data-type]").last())]
    expect(Math.round(button.x - surface.x)).toBe(8)
    expect(start.x).toBeGreaterThan(end.x)
  })

  test("the field keeps its width while the calendar opens and closes", async ({ page }) => {
    await openSink(page)
    const field = fieldOf(variant(page, "date-range"))
    const closed = await box(field)
    await field.evaluate((el) => {
      const seen = new Set<number>()
      ;(window as unknown as { widths: Set<number> }).widths = seen
      const watch = () => {
        // To a hundredth of a pixel: Firefox gives the same width back with a different last digit.
        seen.add(Math.round(el.getBoundingClientRect().width * 100))
        requestAnimationFrame(watch)
      }
      watch()
    })
    const dialog = await openCalendar(page, field)
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    expect(await page.evaluate(() => [...(window as unknown as { widths: Set<number> }).widths])).toEqual([Math.round(closed.width * 100)])
  })

  test("on a phone the two months stack and the calendar stays on the screen", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openSink(page)
    const field = fieldOf(variant(page, "date-range"))
    await field.evaluate((el) => el.scrollIntoView({ block: "start" }))
    const dialog = await openCalendar(page, field)
    const popup = await box(dialog)
    expect(popup.x).toBeGreaterThanOrEqual(0)
    expect(popup.x + popup.width).toBeLessThanOrEqual(390)
    const [first, second] = [await box(dialog.getByRole("grid").first()), await box(dialog.getByRole("grid").last())]
    expect(second.y).toBeGreaterThan(first.y + first.height - 1)
    expect((await box(field)).width).toBeLessThanOrEqual(390)
  })

  test("at 320px the field fits and nothing scrolls sideways, closed or open", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    const field = fieldOf(variant(page, "date-range"))
    const surface = await box(field)
    expect(surface.x).toBeGreaterThanOrEqual(0)
    expect(surface.x + surface.width).toBeLessThanOrEqual(320)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await openCalendar(page, field)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})

test.describe("Date Picker · clearing and presets", () => {
  const outer = (section: Locator) => section.locator("[role=group][data-slot=date-input]")
  const clearOf = (field: Locator) => field.locator("[data-date-picker-clear]")

  test("a clearable field is as wide empty as filled, and the cross sits before the calendar button", async ({ page }) => {
    await openSink(page)
    const fields = outer(variant(page, "clearable"))
    const widths = []
    for (const field of (await fields.all()).slice(0, 4)) widths.push((await box(field)).width)
    expect(widths[0]).toBe(widths[1])
    expect(widths[2]).toBe(widths[3])
    const field = fields.first()
    const [surface, cross, button] = [await box(field), await box(clearOf(field)), await box(triggerOf(field))]
    expect([cross.width, cross.height]).toEqual([20, 20])
    expect(Math.round(button.x - (cross.x + cross.width))).toBe(8)
    expect(Math.round(surface.x + surface.width - (button.x + button.width))).toBe(8)
    await expect(clearOf(fields.nth(1))).toBeHidden()
  })

  test("the cross empties the field and leaves it ready to type", async ({ page }) => {
    await openSink(page)
    const field = outer(variant(page, "clearable")).nth(2)
    await clearOf(field).click()
    await expect(valueOf(field).first()).toHaveValue("")
    await expect(valueOf(field).last()).toHaveValue("")
    await expect(field.getByRole("spinbutton").first()).toBeFocused()
    await expect(clearOf(field)).toBeHidden()
    await page.keyboard.type("12242026")
    await expect(valueOf(field).first()).toHaveValue("2026-12-24")
    await expect(clearOf(field)).toBeVisible()
  })

  test("the presets are a column before the months, as tall as the calendar", async ({ page, isMobile }) => {
    test.skip(isMobile, "on a phone the presets are a row, in the test below")
    await openSink(page)
    const field = outer(variant(page, "clearable")).nth(4)
    await field.evaluate((el) => el.scrollIntoView({ block: "start" }))
    const dialog = await openCalendar(page, field)
    const [popup, presets, grid] = [await box(dialog), await box(dialog.locator("[data-slot=date-picker-presets]")), await box(dialog.getByRole("grid").first())]
    expect(Math.round(presets.x)).toBe(Math.round(popup.x))
    expect(presets.x + presets.width).toBeLessThanOrEqual(grid.x)
    expect(Math.round(presets.height)).toBe(Math.round(popup.height))
    const list = dialog.getByRole("group", { name: "Presets" })
    await expect(list.getByRole("button", { name: "First week" })).toHaveAttribute("aria-pressed", "true")
    await expect(list.getByRole("button", { name: "December" })).toHaveAttribute("aria-disabled", "true")
    await list.getByRole("button", { name: "Second week" }).click()
    await expect(dialog).toBeHidden()
    await expect(valueOf(field).first()).toHaveValue("2026-11-09")
    await expect(valueOf(field).last()).toHaveValue("2026-11-15")
    await expect(triggerOf(field)).toBeFocused()
  })

  test("on a phone the presets are a row above the month and the calendar stays on the screen", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openSink(page)
    const field = outer(variant(page, "clearable")).nth(4)
    await field.evaluate((el) => el.scrollIntoView({ block: "start" }))
    const dialog = await openCalendar(page, field)
    const [popup, presets, grid] = [await box(dialog), await box(dialog.locator("[data-slot=date-picker-presets]")), await box(dialog.getByRole("grid").first())]
    expect(presets.y + presets.height).toBeLessThanOrEqual(grid.y)
    expect(popup.x).toBeGreaterThanOrEqual(0)
    expect(popup.x + popup.width).toBeLessThanOrEqual(390)
  })

  test("at 320px a clearable range with presets fits, closed and open", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    const field = outer(variant(page, "presets"))
    const surface = await box(field)
    expect(surface.x + surface.width).toBeLessThanOrEqual(320)
    await openCalendar(page, field)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
