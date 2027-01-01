import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Listbox in a real browser, what jsdom cannot do or measure: the box and its rows,
// the fills under the pointer and on a chosen row, a real Shift press for a range,
// the keys bringing an option into view, a finger, a form, RTL, forced colors and
// 320px. The rest of its list is in tests/listbox.test.tsx.

const sink = "/fixtures/listbox/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const chosen = (list: Locator) => list.getByRole("option", { selected: true }).allInnerTexts()

async function openIn(page: Page, mode: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("mode", t), mode)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.mode === t, mode)
}

test.describe("Listbox", () => {
  test("draws the box on --card rounded 8 with 4 inside, its rows 32 tall, rounded 4 and 2 apart, in 14px text", async ({ page }) => {
    for (const mode of ["light", "dark"] as const) {
      await openIn(page, mode)
      const list = variant(page, "demo").getByRole("listbox")
      expect(await css(list, "background-color")).toBe(await resolveColor(page, "var(--card)"))
      expect(await css(list, "border-top-left-radius")).toBe("8px")
      expect(await css(list, "padding-top")).toBe("4px")
      const rows = list.getByRole("option")
      const first = await box(rows.nth(0))
      const second = await box(rows.nth(1))
      expect(first.height).toBe(32)
      expect(Math.round(second.y - (first.y + first.height))).toBe(2)
      expect(await css(rows.nth(0), "border-top-left-radius")).toBe("4px")
      expect(await css(rows.nth(0), "font-size")).toBe("14px")
      const area = await box(list)
      expect(Math.round(first.x - area.x)).toBe(4)
      expect(Math.round(first.width)).toBe(Math.round(area.width) - 8)
    }
  })

  test("fills the chosen row and shows its 14px check at the row's end; the others keep the check's room", async ({ page }) => {
    await openIn(page)
    const list = variant(page, "demo").getByRole("listbox")
    const row = list.getByRole("option", { selected: true })
    expect(await css(row, "background-color")).not.toBe("rgba(0, 0, 0, 0)")
    const check = row.locator("[data-slot=listbox-item-indicator]")
    const checkBox = await box(check)
    expect([checkBox.width, checkBox.height]).toEqual([14, 14])
    const rowBox = await box(row)
    expect(Math.round(rowBox.x + rowBox.width - (checkBox.x + checkBox.width))).toBe(8)
    expect(await css(check.locator("svg"), "stroke-width")).toBe("2.571px")
    const other = list.getByRole("option", { selected: false }).first().locator("[data-slot=listbox-item-indicator]")
    expect((await box(other)).width).toBe(14)
    expect(await css(other.locator("svg"), "visibility").catch(() => "hidden")).not.toBe("visible")
  })

  test("lights the row under the pointer and chooses it on a press", async ({ page, isMobile }) => {
    await openIn(page)
    const list = variant(page, "demo").getByRole("listbox")
    const free = list.getByRole("option", { name: "Free" })
    if (!isMobile) {
      expect(await css(free, "background-color")).toBe("rgba(0, 0, 0, 0)")
      await free.hover()
      expect(await css(free, "background-color")).not.toBe("rgba(0, 0, 0, 0)")
    }
    await free.click()
    expect(await chosen(list)).toEqual(["Free"])
    expect(await css(free, "cursor")).toBe("default")
  })

  test("is one Tab stop on the chosen option, and the arrow keys choose as they move", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const list = variant(page, "demo").getByRole("listbox")
    const pro = list.getByRole("option", { name: "Pro" })
    // The one option with tabindex 0 is the chosen one. The tabindex comes once the page runs.
    await expect(list.locator('[role=option][tabindex="0"]')).toHaveText(["Pro"])
    await pro.focus()
    await page.keyboard.press("ArrowDown")
    await expect(list.getByRole("option", { name: "Team" })).toBeFocused()
    expect(await css(list.getByRole("option", { name: "Team" }), "outline-style")).toBe("solid")
    expect(await chosen(list)).toEqual(["Team"])
    await page.keyboard.press("Home")
    expect(await chosen(list)).toEqual(["Free"])
    await page.keyboard.press("Tab")
    expect(await list.evaluate((el) => el.contains(document.activeElement))).toBe(false)
  })

  test("in a multiple list a press turns an option on and off, and Shift with a press takes the range between", async ({ page, isMobile }) => {
    test.skip(isMobile, "a Shift key")
    await openIn(page)
    const list = variant(page, "multiple").getByRole("listbox")
    const options = list.getByRole("option")
    const before = await chosen(list)
    await options.nth(1).click()
    expect((await chosen(list)).length).toBe(before.length + 1)
    await options.nth(1).click()
    expect(await chosen(list)).toEqual(before)
    await options.nth(1).click()
    await options.nth(4).click({ modifiers: ["Shift"] })
    expect((await chosen(list)).length).toBe(5)
    await page.keyboard.press("ControlOrMeta+a")
    expect((await chosen(list)).length).toBe(0)
  })

  test("brings an option into view when the keys reach one past the box's edge", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const list = variant(page, "scroll").getByRole("listbox")
    expect(await list.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
    await list.getByRole("option", { selected: true }).focus()
    await page.keyboard.press("End")
    const last = list.getByRole("option").last()
    await expect(last).toBeFocused()
    const area = await box(list)
    const lastBox = await box(last)
    expect(lastBox.y + lastBox.height).toBeLessThanOrEqual(area.y + area.height + 1)
    expect(await list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
    // The box itself is never a Tab stop, though it scrolls.
    expect(await list.getAttribute("tabindex")).not.toBe("0")
  })

  test("keeps a disabled option on the arrows' path, faded, and never chooses it", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    await openIn(page)
    const list = variant(page, "disabled").getByRole("listbox")
    const off = list.getByRole("option", { disabled: true })
    await expect(off).toHaveAttribute("aria-disabled", "true")
    expect(await css(off, "cursor")).toBe("not-allowed")
    const before = await chosen(list)
    await off.click({ force: true })
    expect(await chosen(list)).toEqual(before)
    if (isMobile) return
    await list.getByRole("option", { selected: true }).focus()
    for (let i = 0; i < 6 && !(await off.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("ArrowDown")
    await expect(off).toBeFocused()
    await expect(off).toHaveAttribute("aria-selected", "false")
  })

  test("sends each chosen value under its name with the form", async ({ page }) => {
    await openIn(page)
    const section = variant(page, "form")
    const inputs = section.locator('input[type=hidden][name="days"]')
    expect(await inputs.evaluateAll((nodes) => nodes.map((node) => (node as HTMLInputElement).value))).toEqual(["Monday", "Friday"])
    // The hidden fields are outside the list box, which may own only options.
    expect(await section.getByRole("listbox").locator("input").count()).toBe(0)
  })

  test("in RTL starts each row at the right and puts the check at the left", async ({ page }) => {
    await openIn(page)
    const row = variant(page, "rtl").getByRole("option", { selected: true }).first()
    const check = await box(row.locator("[data-slot=listbox-item-indicator]"))
    const rowBox = await box(row)
    expect(Math.round(check.x - rowBox.x)).toBe(8)
    expect(await css(row, "direction")).toBe("rtl")
  })

  test("paints the chosen row Highlight and keeps the box's edge under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const list = variant(page, "demo").getByRole("listbox")
    expect(await css(list, "border-top-width")).toBe("1px")
    expect(await css(list.getByRole("option", { selected: true }), "background-color")).toBe(await resolveColor(page, "Highlight"))
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
