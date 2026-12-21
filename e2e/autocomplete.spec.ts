import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, hoverItem, resolveColor } from "./helpers"

// Autocomplete in a real browser, what jsdom cannot do or measure: the list under the
// field and as wide as it, typing that filters, the lit row, a press and Enter writing
// the suggestion, Escape, the ×, inline completion, read-only and disabled, RTL,
// forced colors and 320px. The rest of its list is in tests/autocomplete.test.tsx.

const sink = "/fixtures/autocomplete/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const field = (page: Page, name: string, index = 0) => variant(page, name).getByRole("combobox").nth(index)
const list = (page: Page) => page.getByRole("listbox")
const still = (page: Page) => page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {}))))

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
  await expect.poll(() => field(page, "demo").evaluate((el) => Object.keys(el).some((key) => key.startsWith("__reactProps$")))).toBe(true)
}

test.describe("Autocomplete", () => {
  test("opens the list as text is typed, 6 under the field and as wide as it, on the popup surface", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openIn(page, theme)
      const input = field(page, "demo")
      await input.click()
      await input.pressSequentially("lo")
      await expect(list(page)).toBeVisible()
      await still(page)
      await expect(input).toHaveAttribute("aria-expanded", "true")
      const group = await box(variant(page, "demo").locator("[data-slot=input-group]"))
      const popup = page.locator("[data-slot=autocomplete-content]")
      // The list grows from 95% as it fades in: wait for its full size.
      await expect.poll(async () => Math.round((await box(popup)).width)).toBe(Math.round(group.width))
      const area = await box(popup)
      expect(Math.round(area.x)).toBe(Math.round(group.x))
      expect(Math.round(area.y - (group.y + group.height))).toBe(6)
      expect(await css(popup, "background-color")).toBe(await resolveColor(page, "var(--popover)"))
      expect(await css(popup, "border-top-left-radius")).toBe("8px")
    }
  })

  test("shows the suggestions that contain the text, none of them selected", async ({ page }) => {
    await openIn(page)
    const input = field(page, "demo")
    await input.click()
    await input.pressSequentially("lo")
    await expect(list(page).getByRole("option")).toHaveText(["London", "Los Angeles"])
    await expect(list(page).locator('[aria-selected="true"]')).toHaveCount(0)
    await input.pressSequentially("zz")
    await expect(list(page).getByRole("option")).toHaveCount(0)
    await expect(page.locator("[data-slot=autocomplete-empty]")).toBeVisible()
  })

  test("lights a suggestion with the arrows while focus stays in the field, and Enter writes it and closes", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const input = field(page, "demo")
    await input.click()
    await input.pressSequentially("lo")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowDown")
    const lit = list(page).locator("[data-highlighted]")
    await expect(lit).toHaveText("Los Angeles")
    await expect(input).toBeFocused()
    await expect(input).toHaveAttribute("aria-activedescendant", (await lit.getAttribute("id"))!)
    expect(await css(lit, "background-color")).not.toBe("rgba(0, 0, 0, 0)")
    await page.keyboard.press("Enter")
    await expect(input).toHaveValue("Los Angeles")
    await expect(list(page)).toHaveCount(0)
  })

  test("writes a suggestion on a press, and lights the row under the pointer first", async ({ page, isMobile }) => {
    await openIn(page)
    const input = field(page, "demo")
    await input.click()
    await input.pressSequentially("pa")
    const row = list(page).getByRole("option", { name: "Paris" })
    if (!isMobile) {
      // WebKit's hover in a test carries no movement, which the list waits for: hoverItem sends one.
      await hoverItem(row)
      await expect(row).toHaveAttribute("data-highlighted", "")
    }
    await row.click()
    await expect(input).toHaveValue("Paris")
    await expect(list(page)).toHaveCount(0)
  })

  test("closes on Escape and keeps what was typed; the × empties the field and is gone when it is empty", async ({ page, isMobile }) => {
    await openIn(page)
    const input = field(page, "demo")
    const clear = variant(page, "demo").locator("[data-slot=autocomplete-clear]")
    await expect(clear).toHaveCount(0)
    await input.click()
    await input.pressSequentially("ber")
    await expect(list(page)).toBeVisible()
    if (!isMobile) {
      await page.keyboard.press("Escape")
      await expect(list(page)).toHaveCount(0)
      await expect(input).toHaveValue("ber")
    }
    await expect(clear).toHaveAttribute("tabindex", "-1")
    await clear.click()
    await expect(input).toHaveValue("")
    await expect(clear).toHaveCount(0)
  })

  test("writes the lit suggestion into the field as the arrows move, with mode both", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const input = field(page, "inline")
    await input.click()
    await input.pressSequentially("a")
    await expect(list(page)).toBeVisible()
    await page.keyboard.press("ArrowDown")
    const lit = await list(page).locator("[data-highlighted]").innerText()
    await expect(input).toHaveValue(lit.trim())
  })

  test("shows every suggestion on a click when the field asks for it", async ({ page }) => {
    await openIn(page)
    const input = field(page, "icon")
    await input.click()
    await expect(list(page)).toBeVisible()
    expect(await list(page).getByRole("option").count()).toBeGreaterThan(2)
  })

  test("names each group of suggestions by its label", async ({ page }) => {
    await openIn(page)
    const input = field(page, "groups")
    await input.click()
    await input.pressSequentially("a")
    await expect(list(page)).toBeVisible()
    const group = list(page).getByRole("group").first()
    await expect(group).toHaveAccessibleName(/.+/)
  })

  test("is natively disabled, and read-only never opens its list", async ({ page }) => {
    await openIn(page)
    await expect(field(page, "states", 0)).toBeDisabled()
    const readOnly = field(page, "states", 1)
    await expect(readOnly).toHaveAttribute("readonly", "")
    await readOnly.click()
    await page.keyboard.press("ArrowDown")
    await page.waitForTimeout(300)
    await expect(list(page)).toHaveCount(0)
    await expect(readOnly).toHaveValue("Lisbon")
    await expect(field(page, "states", 2)).toHaveAttribute("aria-invalid", "true")
  })

  test("in RTL lines the list up with the field's right edge", async ({ page }) => {
    await openIn(page)
    const input = field(page, "rtl")
    await input.click()
    await input.press("ArrowDown")
    await expect(list(page)).toBeVisible()
    await still(page)
    const group = await box(variant(page, "rtl").locator("[data-slot=input-group]"))
    const area = await box(page.locator("[data-slot=autocomplete-content]"))
    expect(Math.round(area.x + area.width)).toBe(Math.round(group.x + group.width))
    expect(await css(list(page), "direction")).toBe("rtl")
  })

  test("paints the lit suggestion Highlight under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const input = field(page, "demo")
    await input.click()
    await input.pressSequentially("lo")
    await page.keyboard.press("ArrowDown")
    expect(await css(list(page).locator("[data-highlighted]"), "background-color")).toBe(await resolveColor(page, "Highlight"))
    expect(await css(page.locator("[data-slot=autocomplete-content]"), "border-top-width")).toBe("1px")
  })

  test("at 320px nothing scrolls sideways with the list open, and the field's text is 16px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    const input = field(page, "demo")
    await input.click()
    await input.pressSequentially("lo")
    await expect(list(page)).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    expect(parseFloat(await css(input, "font-size"))).toBeGreaterThanOrEqual(16)
  })
})
