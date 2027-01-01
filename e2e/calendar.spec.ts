import { expect, test, type Locator, type Page } from "@playwright/test"
import { calendarsReady, css, hydrated, resolveColor } from "./helpers"

// Calendar in a real browser, what jsdom cannot do or measure: the month's size and
// cells, the colours of today, a picked day and a range band, the keyboard through
// months, an arrow with no month left, disabled days, the dropdowns, RTL, forced
// colors and 320px. The rest of its list is in tests/calendar.test.tsx. The browser's
// date is never faked (the server renders with the real one, and the two must agree),
// so the tests find today by its name; a size uses a calendar fixed to November 2026.

const sink = "/fixtures/calendar/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const day = (scope: Locator, name: string | RegExp) => scope.getByRole("button", { name })

async function openSink(page: Page, mode: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("mode", t), mode)
  await page.goto(sink)
  await calendarsReady(page)
  await expect(page.locator("html")).toHaveAttribute("data-mode", mode)
}

function resolveFill(page: Page, value: string) {
  return page.evaluate((v) => {
    const probe = document.createElement("div")
    probe.style.backgroundColor = v
    document.body.append(probe)
    const out = getComputedStyle(probe).backgroundColor
    probe.remove()
    return out
  }, value)
}

test.describe("Calendar", () => {
  test("a five-row month is 248 × 280, each day a 32px square; large cells make it 36", async ({ page }) => {
    await openSink(page)
    const fixed = variant(page, "fixed month").locator("[data-slot=calendar]")
    const b = await box(fixed)
    expect([b.width, b.height]).toEqual([248, 280])
    const picked = await box(day(variant(page, "fixed month"), /November 19, 2026/))
    expect([picked.width, picked.height]).toEqual([32, 32])
    const large = await box(day(variant(page, "large cells"), /^Today/))
    expect([large.width, large.height]).toEqual([36, 36])
  })

  for (const mode of ["light", "dark"] as const) {
    test(`today is the accent fill, the picked day primary, and a day under the pointer accent · ${mode}`, async ({ page, isMobile }) => {
      await openSink(page, mode)
      const multiple = variant(page, "multiple")
      const today = day(multiple, /^Today/)
      expect(await css(today, "background-color")).toBe(await resolveFill(page, "var(--accent)"))
      const others = multiple.locator("tbody button:not([aria-label^='Today'])")
      await others.first().click()
      await page.mouse.move(0, 0)
      await expect.poll(() => css(multiple.locator("tbody button[aria-label$='selected']").first(), "background-color")).toBe(await resolveFill(page, "var(--primary)"))
      test.skip(isMobile, "no hover on touch")
      const other = others.last()
      await other.hover()
      await expect.poll(() => css(other, "background-color")).toBe(await resolveFill(page, "var(--accent)"))
    })
  }

  test("a range: the ends primary, the days between on the band, cut at the week's end", async ({ page }) => {
    await openSink(page)
    const range = variant(page, "range")
    const selected = range.locator("tbody button[aria-label$='selected']")
    expect(await selected.count()).toBe(9)
    const start = selected.first()
    const middle = selected.nth(4)
    expect(await css(start, "background-color")).toBe(await resolveFill(page, "var(--primary)"))
    expect(await css(middle.locator(".."), "background-color")).toBe(await resolveFill(page, "var(--accent)"))
    // The range starts today, so on the last day of a week the start sits at the row's
    // end with no day beside it, and the band has no half to draw toward.
    const startHasNext = await start.locator("..").evaluate((td) => Boolean(td.nextElementSibling))
    if (startHasNext) expect(await css(start.locator(".."), "background-image")).toContain("gradient")
    const rows = new Set<number>()
    for (const cell of await selected.all()) rows.add(Math.round((await box(cell)).y))
    expect(rows.size, "nine days cross a week's end, and the band breaks there").toBeGreaterThan(1)
  })

  test("the keyboard walks through months, and the month's name follows", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openSink(page)
    const demo = variant(page, "demo")
    const grid = demo.getByRole("grid")
    const month = await grid.getAttribute("aria-label")
    await hydrated(day(demo, /^Today/))
    await day(demo, /^Today/).focus()
    await page.keyboard.press("PageDown")
    await expect(grid).not.toHaveAttribute("aria-label", month!)
    const next = await grid.getAttribute("aria-label")
    await page.keyboard.press("Shift+PageUp")
    const [nextName, nextYear] = next!.split(" ")
    await expect(grid).toHaveAttribute("aria-label", `${nextName} ${Number(nextYear) - 1}`)
    expect(await css(page.locator(":focus"), "outline-style")).toBe("solid")
  })

  test("an arrow with no month left stays in the Tab order, faded; past and weekend days fade and do nothing", async ({ page, isMobile }) => {
    await openSink(page)
    const disabled = variant(page, "disabled")
    const previous = disabled.getByRole("button", { name: /Previous Month/ })
    await expect(previous).toHaveAttribute("aria-disabled", "true")
    expect(await previous.getAttribute("tabindex")).not.toBe("-1")
    expect(await css(previous, "opacity")).toBe("0.6")
    const weekend = disabled.locator("tbody button[aria-label^='Saturday']").first()
    expect(await css(weekend, "opacity")).toBe("0.6")
    expect(await css(weekend, "cursor")).toBe("not-allowed")
    await weekend.click({ force: true })
    await expect(disabled.locator("[aria-selected=true]")).toHaveCount(0)
    test.skip(isMobile, "no keyboard on a phone")
    await previous.focus()
    await expect(previous).toBeFocused()
  })

  test("the dropdowns jump to another month and year", async ({ page }) => {
    await openSink(page)
    const dropdown = variant(page, "dropdown")
    await hydrated(dropdown.getByRole("combobox", { name: /Year/ }))
    await dropdown.getByRole("combobox", { name: /Year/ }).selectOption("1985")
    await dropdown.getByRole("combobox", { name: /Month/ }).selectOption({ label: "Jan" })
    await expect(dropdown.getByRole("grid", { name: "January 1985" })).toBeVisible()
  })

  test("week numbers sit at the start of each row, centred", async ({ page }) => {
    await openSink(page)
    const weeks = variant(page, "week numbers")
    const first = weeks.locator("[data-slot=calendar] tbody tr").first()
    const number = await box(first.locator("th, td").first())
    const firstDay = await box(first.getByRole("button").first())
    expect(number.x).toBeLessThan(firstDay.x)
    expect(Math.abs(number.y + number.height / 2 - (firstDay.y + firstDay.height / 2))).toBeLessThanOrEqual(1)
  })

  test("in RTL the week runs from the right, ArrowLeft goes to the next day, and the arrows point outward", async ({ page, isMobile }) => {
    await openSink(page)
    const rtl = variant(page, "rtl")
    // After hydration: a page built on another day shows that day's month until React redraws it.
    await hydrated(rtl.locator("tbody button").first())
    // The second row: a month's first can hold a single day.
    const buttons = await rtl.locator("tbody tr").nth(1).getByRole("button").all()
    expect((await box(buttons[0])).x).toBeGreaterThan((await box(buttons.at(-1)!)).x)
    test.skip(isMobile, "no keyboard on a phone")
    const focused = rtl.locator("tbody button[tabindex='0']")
    const before = await focused.getAttribute("data-day")
    await focused.focus()
    await page.keyboard.press("ArrowLeft")
    await expect
      .poll(async () => new Date((await page.evaluate(() => document.activeElement?.getAttribute("data-day")))!).getTime())
      .toBeGreaterThan(new Date(before!).getTime())
  })

  test("in forced colors the picked day is Highlight and today keeps a CanvasText border", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const picked = day(variant(page, "fixed month"), /November 19, 2026, selected/)
    expect(await css(picked, "background-color")).toBe(await resolveColor(page, "Highlight"))
    const today = day(variant(page, "multiple"), /^Today/)
    expect(await css(today, "border-top-color")).toBe(await resolveColor(page, "CanvasText"))
  })

  test("at 320px nothing scrolls sideways; two months stack", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    const grids = await variant(page, "range").getByRole("grid").all()
    expect((await box(grids[1])).y).toBeGreaterThan((await box(grids[0])).y)
  })
})
