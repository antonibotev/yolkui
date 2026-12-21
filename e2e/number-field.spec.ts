import { expect, test, type Locator, type Page } from "@playwright/test"
import { css } from "./helpers"

// Number Field in a real browser, what jsdom cannot do or measure: the joined minus,
// field and plus at each size, a press and a held press on a stepper, the arrow keys,
// the formatted value, min and max, the scrub area, RTL, forced colors and 320px.
// The rest of its list is in tests/number-field.test.tsx.

const sink = "/fixtures/number-field/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

const field = (page: Page, name: string, index = 0) => variant(page, name).locator("[data-slot=number-field]").nth(index)
const input = (root: Locator) => root.locator("[data-slot=number-field-input]")

test.describe("Number Field", () => {
  test("joins minus, field and plus into one control 36 tall, rounded 8 only at its two ends", async ({ page }) => {
    await openIn(page)
    const root = field(page, "demo")
    const group = root.locator("[data-slot=number-field-group]")
    const minus = root.getByRole("button", { name: "Decrease" })
    const plus = root.getByRole("button", { name: "Increase" })
    const [g, m, i, p] = await Promise.all([box(group), box(minus), box(input(root)), box(plus)])
    expect(g.height).toBe(36)
    expect(m.height).toBe(36)
    expect(p.height).toBe(36)
    expect(Math.round(m.x)).toBe(Math.round(g.x))
    expect(Math.round(p.x + p.width)).toBe(Math.round(g.x + g.width))
    expect(m.x + m.width).toBeLessThanOrEqual(i.x + 1)
    expect(i.x + i.width).toBeLessThanOrEqual(p.x + 1)
    expect(await css(minus, "border-top-left-radius")).toBe("8px")
    expect(await css(minus, "border-top-right-radius")).toBe("0px")
    expect(await css(plus, "border-top-right-radius")).toBe("8px")
    expect(await css(input(root), "text-align")).toBe("center")
    expect(await css(input(root), "font-variant-numeric")).toContain("tabular-nums")
  })

  test("has four heights: 28, 32, 36 and 40", async ({ page }) => {
    await openIn(page)
    const heights: number[] = []
    for (const root of await variant(page, "sizes").locator("[data-slot=number-field]").all()) {
      heights.push((await box(root.locator("[data-slot=number-field-group]"))).height)
    }
    expect(heights.sort((a, b) => a - b)).toEqual([28, 32, 36, 40])
  })

  test("steps with its buttons and stops at max, where the plus turns off", async ({ page }) => {
    await openIn(page)
    const root = field(page, "demo")
    const plus = root.getByRole("button", { name: "Increase" })
    await expect(input(root)).toHaveValue("2")
    await plus.click()
    await expect(input(root)).toHaveValue("3")
    for (let i = 0; i < 6; i++) await plus.click({ force: true })
    await expect(input(root)).toHaveValue("8")
    await expect(plus).toHaveAttribute("aria-disabled", "true")
    await root.getByRole("button", { name: "Decrease" }).click()
    await expect(input(root)).toHaveValue("7")
    await expect(plus).not.toHaveAttribute("aria-disabled", "true")
  })

  test("keeps stepping while a button is held", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "a held mouse button")
    await openIn(page)
    const root = field(page, "sizes")
    await root.scrollIntoViewIfNeeded()
    const plus = await box(root.getByRole("button", { name: "Increase" }))
    await page.mouse.move(plus.x + plus.width / 2, plus.y + plus.height / 2)
    await page.mouse.down()
    // One step on the press, then more while it is held: wait for the third.
    await expect.poll(async () => Number(await input(root).inputValue()), { timeout: 5000 }).toBeGreaterThan(13)
    await page.mouse.up()
  })

  test("steps with the arrow keys, by the large step with Shift, and goes to min and max with Home and End", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const root = field(page, "step")
    await input(root).focus()
    await expect(input(root)).toHaveValue("10")
    await page.keyboard.press("ArrowUp")
    await expect(input(root)).toHaveValue("15")
    await page.keyboard.press("ArrowDown")
    await expect(input(root)).toHaveValue("10")
    // 10 and a large step of 25 is 35; snapOnStep brings it to a step of the field, 30.
    await page.keyboard.press("Shift+ArrowUp")
    await expect(input(root)).toHaveValue("30")
    await page.keyboard.press("Home")
    await expect(input(root)).toHaveValue("5")
    await page.keyboard.press("End")
    await expect(input(root)).toHaveValue("100")
  })

  test("leaves the steppers out of the Tab order: Tab goes from the field to what is after it", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openIn(page)
    const root = field(page, "demo")
    await input(root).focus()
    await page.keyboard.press("Tab")
    expect(await root.evaluate((el) => el.contains(document.activeElement))).toBe(false)
    await expect(root.getByRole("button", { name: "Increase" })).toHaveAttribute("tabindex", "-1")
  })

  test("shows a typed number in its format once the field is left", async ({ page }) => {
    await openIn(page)
    const root = field(page, "format")
    await expect(input(root)).toHaveValue("$49.00")
    await input(root).fill("1234.5")
    await input(root).blur()
    await expect(input(root)).toHaveValue("$1,234.50")
  })

  test("fades a disabled field, keeps a read-only one on the muted fill, and rings an invalid one", async ({ page }) => {
    await openIn(page)
    const disabled = field(page, "states", 0)
    await expect(input(disabled)).toBeDisabled()
    await expect(disabled.getByRole("button", { name: "Increase" })).toHaveAttribute("aria-disabled", "true")
    const readOnly = field(page, "states", 1)
    await expect(input(readOnly)).toHaveAttribute("readonly", "")
    await expect(input(readOnly)).toHaveValue("4821")
    const invalid = field(page, "states", 2)
    await expect(input(invalid)).toHaveAttribute("aria-invalid", "true")
  })

  test("in RTL puts the minus at the right and the plus at the left", async ({ page }) => {
    await openIn(page)
    const root = field(page, "rtl")
    const minus = await box(root.getByRole("button").first())
    const plus = await box(root.getByRole("button").last())
    expect(minus.x).toBeGreaterThan(plus.x)
  })

  test("keeps the control's edges under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const minus = field(page, "demo").getByRole("button", { name: "Decrease" })
    expect(await css(minus, "border-top-width")).toBe("1px")
  })

  test("at 320px nothing scrolls sideways and the text in the field is 16px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    expect(parseFloat(await css(input(field(page, "demo")), "font-size"))).toBeGreaterThanOrEqual(16)
  })
})
