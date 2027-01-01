import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Combobox in a real browser, what jsdom cannot do or measure: the list under the
// whole field, the end buttons' places, chips and the + , read-only, a form the
// browser submits, the screen's edge, RTL, 320px and forced colors. The rest of its
// list is in tests/combobox.test.tsx.

const box = async (locator: Locator) => (await locator.boundingBox())!
const list = (page: Page) => page.getByRole("listbox")
const popup = (page: Page) => page.locator("[data-slot=combobox-content]")

/** Waits out the list's 150ms fade and scale, so it is measured at its real size. */
// The opening has finished: full opacity at full scale. Waiting on getAnimations() alone
// missed an animation a slow runner had not started yet (rows measured at 95%).
async function settled(page: Page) {
  await expect(popup(page)).toBeVisible()
  await expect.poll(() => popup(page).evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
  await expect.poll(() => popup(page).evaluate((el) => getComputedStyle(el).scale)).toMatch(/^(none|1)$/)
  await popup(page).evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)))
}

async function open(page: Page) {
  await page.goto("/docs/components/combobox")
  await page.locator("[data-preview]").first().waitFor()
}

// "Framework" and "Frameworks" also name the read-only example; the description tells them apart.
const single = (page: Page) => page.getByRole("combobox", { name: "Framework", exact: true, description: /project template/ })
const plus = (page: Page) => page.getByRole("combobox", { name: /Frameworks$/, description: /Pick any you work in/ })
/** The InputGroup around an input, pinned by the input's id so it holds while names change. */
async function fieldOf(input: Locator) {
  const id = await input.getAttribute("id")
  return input.page().locator(`[data-slot=input-group]:has([id="${id}"])`)
}

test.describe("Combobox", () => {
  test.beforeEach(async ({ page }) => open(page))

  test("the list opens 6 under the whole field, as wide as it", async ({ page }) => {
    const input = single(page)
    // Room below for the list: on a phone the field loads low and the list rightly flips above.
    await input.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 120))
    await input.click()
    await settled(page)
    const [field, list_] = [await box(await fieldOf(input)), await box(popup(page))]
    expect(Math.abs(list_.x - field.x)).toBeLessThanOrEqual(1)
    expect(Math.abs(list_.width - field.width)).toBeLessThanOrEqual(1)
    expect(Math.abs(list_.y - (field.y + field.height + 6))).toBeLessThanOrEqual(1)
  })

  test("typing filters, an empty result says so, Enter picks, the × empties and keeps focus", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    const input = single(page)
    await input.click()
    await input.pressSequentially("xyz")
    await expect(popup(page)).toContainText("No framework found.")
    await input.fill("")
    await input.pressSequentially("ast")
    await expect(list(page).getByRole("option")).toHaveText(["Astro"])
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    await expect(input).toHaveValue("Astro")
    await expect(list(page)).toBeHidden()
    const clear = (await fieldOf(input)).getByRole("button", { name: "Clear" })
    await clear.click()
    await expect(input).toHaveValue("")
    await expect(input).toBeFocused()
    await expect(clear).toBeHidden()
  })

  test("the chevron's glyph sits as far from the field's end as from its top, the × 4 before it", async ({ page }) => {
    const input = single(page)
    await input.click()
    await input.pressSequentially("Remix")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    await expect(input).toHaveValue("Remix")
    const field = await box(await fieldOf(input))
    const end = await fieldOf(input)
    const chevron = await box(end.locator("[data-slot=combobox-trigger]"))
    const glyph = await box(end.locator("[data-slot=combobox-trigger] svg"))
    const clear = await box(end.locator("[data-slot=combobox-clear]"))
    expect(field.x + field.width - (glyph.x + glyph.width)).toBeCloseTo(glyph.y - field.y, 0)
    expect(glyph.width).toBe(16)
    expect(Math.round(chevron.x - (clear.x + clear.width))).toBe(4)
  })

  test("items are 4px shorter than the field, the list 8 round and its rows 4", async ({ page }) => {
    const input = single(page)
    await input.click()
    const item = list(page).getByRole("option").first()
    await settled(page)
    expect((await box(item)).height).toBe((await box(await fieldOf(input))).height - 4)
    expect(await css(item, "border-top-left-radius")).toBe("4px")
    expect(await css(popup(page), "border-top-left-radius")).toBe("8px")
  })

  test("the + opens the list with the search focused, a pick adds a chip and leaves it open, Escape returns to the +", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    const trigger = plus(page)
    const chips = page.getByRole("toolbar", { name: "Selected frameworks" }).first()
    await expect(chips.locator("[data-slot=combobox-chip]")).toHaveCount(2)
    await trigger.focus()
    await page.keyboard.press("Enter")
    const search = popup(page).getByPlaceholder("Search")
    await expect(search).toBeFocused()
    await search.pressSequentially("gat")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    await expect(chips.locator("[data-slot=combobox-chip]")).toHaveCount(3)
    await expect(list(page)).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(list(page)).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test("← on the + reaches the last chip, Backspace removes it, → returns to the +", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    const trigger = plus(page)
    const chips = page.getByRole("toolbar", { name: "Selected frameworks" }).first().locator("[data-slot=combobox-chip]")
    await trigger.focus()
    await page.keyboard.press("ArrowLeft")
    await expect(chips.last()).toBeFocused()
    await expect(chips.last()).toContainText("Astro")
    await page.keyboard.press("ArrowRight")
    await expect(trigger).toBeFocused()
    await page.keyboard.press("ArrowLeft")
    await page.keyboard.press("Backspace")
    await expect(chips).toHaveCount(1)
    await expect(chips).toContainText("Next.js")
  })

  test("chips are 24 high, 4 round, with 6 around them in the field", async ({ page }) => {
    const toolbar = page.getByRole("toolbar", { name: "Selected frameworks" }).first()
    const chip = toolbar.locator("[data-slot=combobox-chip]").first()
    const [c, t] = [await box(chip), await box(toolbar)]
    expect(c.height).toBe(24)
    expect(await css(chip, "border-top-left-radius")).toBe("4px")
    expect(Math.round(c.y - t.y)).toBe(6)
    expect(Math.round(c.x - t.x)).toBe(6)
  })

  test("read-only opens nothing and shows no ×, no chevron, no chip ×", { tag: "@enhancement" }, async ({ page }) => {
    const input = page.getByRole("combobox", { name: "Framework", exact: true, description: /Set when the project was created/ })
    await input.click()
    await expect(list(page)).toBeHidden()
    const field = await fieldOf(input)
    await expect(field.getByRole("button", { name: "Clear" })).toHaveCount(0)
    await expect(field.getByRole("button", { name: "Open" })).toBeHidden()
    const readOnlyChips = page.getByRole("toolbar", { name: "Selected frameworks" }).last()
    await readOnlyChips.click({ position: { x: 10, y: 10 } })
    await expect(page.locator("[data-slot=combobox-content]")).toBeHidden()
    for (const remove of await readOnlyChips.getByRole("button", { name: /^Remove/ }).all()) await expect(remove).toBeHidden()
  })

  test("at 320px the list stays inside the screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await open(page)
    const input = single(page)
    await input.scrollIntoViewIfNeeded()
    await input.click()
    await settled(page)
    const p = await box(popup(page))
    expect(p.x).toBeGreaterThanOrEqual(0)
    expect(p.x + p.width).toBeLessThanOrEqual(320)
  })

  test("in forced colors the list has a visible edge", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await single(page).click()
    await expect(list(page)).toBeVisible()
    expect(parseFloat(await css(popup(page), "border-top-width"))).toBeGreaterThanOrEqual(1)
  })

  test("in forced colors the item under the pointer takes Highlight and HighlightText", async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium" || isMobile, "forced colors emulation is Chromium only; a phone has no pointer")
    await page.emulateMedia({ forcedColors: "active" })
    await single(page).click()
    const item = list(page).getByRole("option").nth(1)
    await item.hover()
    await expect(item).toHaveAttribute("data-highlighted", "")
    expect(await css(item, "background-color")).toBe(await resolveColor(page, "Highlight"))
    expect(await css(item, "color")).toBe(await resolveColor(page, "HighlightText"))
  })

  test("with autoHighlight the first match is lit, in the highlight colour, as you type", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard")
    const city = page.getByRole("combobox", { name: "City" })
    await city.scrollIntoViewIfNeeded()
    // Base UI matches anywhere in the label, so "lo" leaves London alone.
    await city.fill("lo")
    const london = list(page).getByRole("option", { name: "London" })
    await expect(london).toHaveAttribute("data-highlighted", "")
    await expect(city).toHaveAttribute("aria-activedescendant", (await london.getAttribute("id"))!)
    expect(await css(london, "background-color")).not.toBe("rgba(0, 0, 0, 0)")
    await page.keyboard.press("Enter")
    await expect(city).toHaveValue("London")
  })

  test("the field's focus outline is 2px and shows at once", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    const input = single(page)
    await input.focus()
    const field = await fieldOf(input)
    // Sampled at once: no transition fades it in.
    expect(await css(field, "outline-width")).toBe("2px")
    expect(await css(field, "outline-style")).toBe("solid")
  })
})

test.describe("Combobox · fixture", () => {
  test("the browser submits the chosen value, every chip's value, and a read-only one", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard")
    await page.goto("/fixtures/combobox")
    await page.getByRole("combobox", { name: "Several" }).focus()
    await page.keyboard.press("Enter")
    await page.keyboard.type("gr")
    await expect(page.getByRole("option")).toHaveText(["Grapes"])
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    await page.keyboard.press("Escape")
    await expect(page.locator("[data-slot=combobox-content]")).toBeHidden()
    await page.getByRole("button", { name: "Send" }).click()
    await expect(page.getByRole("status", { name: "Sent" })).toHaveText("single=banana&several=apple&several=grapes&kept=grapes")
  })

  test("at the bottom of the screen the list opens above the field, on screen", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard")
    await page.goto("/fixtures/combobox")
    const input = page.getByRole("combobox", { name: "At the bottom" })
    await input.scrollIntoViewIfNeeded()
    await input.focus()
    await page.keyboard.press("ArrowDown")
    await settled(page)
    const [p, f] = [await box(popup(page)), await box(await fieldOf(input))]
    expect(p.y + p.height).toBeLessThanOrEqual(f.y)
    expect(p.y).toBeGreaterThanOrEqual(0)
  })
})

test.describe("Combobox · right to left", () => {
  test("in an RTL box the list lines up with the field's right edge", async ({ page }) => {
    await page.goto("/fixtures/combobox/kitchen-sink")
    const input = page.getByRole("combobox", { name: "الفاكهة" })
    await input.scrollIntoViewIfNeeded()
    await input.click()
    await settled(page)
    const [p, f] = [await box(popup(page)), await box(await fieldOf(input))]
    expect(Math.abs(p.x + p.width - (f.x + f.width))).toBeLessThanOrEqual(1)
  })
})
