import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, hydrated, resolveColor } from "./helpers"

// Select in a real browser, what jsdom cannot do or measure: where the list opens,
// its sizes and radii, the trigger's width, the ButtonGroup seam, focus, the pointer,
// a form the browser submits, forced colors, RTL and 320px. The rest of its list is in
// tests/select.test.tsx.

const box = async (locator: Locator) => (await locator.boundingBox())!

async function open(page: Page) {
  await page.goto("/docs/components/select")
  await page.locator("[data-preview]").first().waitFor()
  // On a slow runner a key pressed before hydration opened the list and React closed it again.
  await hydrated(page.getByRole("combobox", { name: "Fruit" }))
}

const list = (page: Page) => page.getByRole("listbox")

test.describe("Select", () => {
  test.beforeEach(async ({ page }) => open(page))

  test("its chevron sits as far from the end as from the top and bottom, at every size and in the pill", async ({ page }) => {
    await page.goto("/fixtures/select/kitchen-sink")
    for (const field of await page.locator('section[data-variant="sizes"] [data-slot=select-trigger]').all()) {
      const [area, chevron] = [await box(field), await box(field.locator("svg").last())]
      expect(area.x + area.width - (chevron.x + chevron.width), `${area.height} tall`).toBeCloseTo(chevron.y - area.y, 0)
    }
  })

  test("with a mouse the list opens over the trigger, the chosen item on the trigger's text", async ({ page, isMobile }) => {
    test.skip(isMobile, "touch opens below")
    const trigger = page.getByRole("combobox", { name: "Fruit" }).first()
    const value = trigger.locator("[data-slot=select-value]")
    const before = await box(value)
    await trigger.click()
    const chosen = list(page).getByRole("option", { name: "Banana" })
    await expect(chosen).toBeVisible()
    await expect.poll(async () => (await box(list(page))).height).toBeGreaterThan(0)
    const text = await box(chosen.locator("[data-slot=select-item-text]"))
    expect(Math.abs(text.x - before.x)).toBeLessThanOrEqual(1)
    expect(Math.abs(text.y + text.height / 2 - (before.y + before.height / 2))).toBeLessThanOrEqual(1)
  })

  test("from the keyboard it also opens over the trigger, the chosen item focused", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    const trigger = page.getByRole("combobox", { name: "Fruit" }).first()
    const before = await box(trigger.locator("[data-slot=select-value]"))
    await trigger.focus()
    await page.keyboard.press("ArrowDown")
    const chosen = list(page).getByRole("option", { name: "Banana" })
    await expect(chosen).toBeFocused()
    const text = await box(chosen.locator("[data-slot=select-item-text]"))
    expect(Math.abs(text.x - before.x)).toBeLessThanOrEqual(1)
    expect(Math.abs(text.y + text.height / 2 - (before.y + before.height / 2))).toBeLessThanOrEqual(1)
  })

  test("on touch it opens 6 below, at least as wide as the trigger, lined up with it", async ({ page, isMobile }) => {
    test.skip(!isMobile, "touch only")
    const trigger = page.getByRole("combobox", { name: "Fruit" }).first()
    // Room below for the list: on a phone the trigger loads low and the list rightly flips above.
    await trigger.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 120))
    await trigger.tap()
    await expect(list(page)).toBeVisible()
    const content = page.locator("[data-slot=select-content]")
    // Measured once the 150ms scale from 95% has finished.
    await expect.poll(() => css(content, "opacity")).toBe("1")
    await expect.poll(() => css(content, "scale")).toMatch(/^(none|1)$/)
    const t = await box(trigger)
    const popup = await box(content)
    expect(Math.abs(popup.y - (t.y + t.height + 6))).toBeLessThanOrEqual(1)
    expect(popup.width).toBeGreaterThanOrEqual(t.width - 0.5)
    expect(Math.abs(popup.x - t.x)).toBeLessThanOrEqual(1)
  })

  test("Escape closes the list and focus returns to the trigger", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    const trigger = page.getByRole("combobox", { name: "Fruit" }).first()
    await trigger.focus()
    await page.keyboard.press("ArrowDown")
    await expect(list(page)).toBeVisible()
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Escape")
    await expect(list(page)).toBeHidden()
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveText(/Banana/)
  })

  test("picking a longer item never changes the trigger's width", { tag: "@enhancement" }, async ({ page }) => {
    const trigger = page.getByRole("combobox", { name: "Rows per page, default", exact: true })
    const width = (await box(trigger)).width
    for (const name of ["10 rows", "50 rows"]) {
      await trigger.click()
      await list(page).getByRole("option", { name }).click()
      await expect(list(page)).toBeHidden()
      await expect(trigger).toHaveText(new RegExp(name))
      expect((await box(trigger)).width).toBe(width)
    }
  })

  for (const [size, height] of [["xs", 28], ["sm", 32], ["default", 36], ["lg", 40]] as const) {
    test(`at ${size} the trigger is ${height}, its items ${height - 4}, the list 8 round and its rows 4`, async ({ page }) => {
      const trigger = page.getByRole("combobox", { name: `Rows per page, ${size}`, exact: true })
      expect((await box(trigger)).height).toBe(height)
      expect(await css(trigger, "border-top-left-radius")).toBe("8px")
      await trigger.click()
      const item = list(page).getByRole("option").first()
      await expect(item).toBeVisible()
      expect((await box(item)).height).toBe(height - 4)
      expect(await css(item, "border-top-left-radius")).toBe("4px")
      expect(await css(page.locator("[data-slot=select-content]"), "border-top-left-radius")).toBe("8px")
    })
  }

  test("a pill trigger keeps the list at 8 and its rows at 4", async ({ page }) => {
    const trigger = page.getByRole("combobox", { name: "Rows per page, default pill" })
    expect(await css(trigger, "border-top-left-radius")).not.toBe("8px")
    await trigger.click()
    await expect(list(page)).toBeVisible()
    expect(await css(page.locator("[data-slot=select-content]"), "border-top-left-radius")).toBe("8px")
    expect(await css(list(page).getByRole("option").first(), "border-top-left-radius")).toBe("4px")
  })

  test("in a ButtonGroup the trigger meets its Input without a gap, and nothing moves while the list is open", { tag: "@enhancement" }, async ({ page }) => {
    for (const [select, input] of [["Currency", "Price"], ["Unit", "Weight"]]) {
      const trigger = page.getByRole("combobox", { name: select, exact: true })
      // The Input's edge is drawn by its wrapper, not the text field inside.
      const field = page.locator("[data-slot=input]", { has: page.getByRole("textbox", { name: input }) })
      await trigger.scrollIntoViewIfNeeded()
      const [t, f] = [await box(trigger), await box(field)]
      const seam = select === "Currency" ? f.x - (t.x + t.width) : t.x - (f.x + f.width)
      expect(Math.abs(seam)).toBeLessThanOrEqual(1)
      await trigger.focus()
      await page.keyboard.press("ArrowDown")
      await expect(list(page)).toBeVisible()
      expect(await box(field)).toEqual(f)
      expect(await box(trigger)).toEqual(t)
      await page.keyboard.press("Escape")
      await expect(list(page)).toBeHidden()
    }
  })

  test("a disabled trigger is reached by Tab, opens nothing, and its Tooltip says why", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    const plan = page.getByRole("combobox", { name: "Plan", description: "Only owners can change the plan" })
    await expect(plan).toHaveAttribute("aria-disabled", "true")
    await plan.click({ force: true })
    await expect(list(page)).toBeHidden()
    await plan.focus()
    await page.keyboard.press("ArrowDown")
    await expect(list(page)).toBeHidden()
    // A keyboard user's pointer is not resting on the trigger it just clicked: a
    // press closes a Tooltip, and the pointer still over it kept it shut on GitHub's runners.
    await page.mouse.move(0, 0)
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(plan).toBeFocused()
    await expect(page.getByRole("tooltip")).toHaveText("Only owners can change the plan")
  })

  test("a long list stays on screen and scrolls inside", async ({ page }) => {
    const trigger = page.getByRole("combobox", { name: "Timezone" })
    await trigger.scrollIntoViewIfNeeded()
    await trigger.click()
    await expect(list(page)).toBeVisible()
    const popup = await box(page.locator("[data-slot=select-content]"))
    const viewport = page.viewportSize()!
    expect(popup.y).toBeGreaterThanOrEqual(0)
    expect(popup.y + popup.height).toBeLessThanOrEqual(viewport.height)
    const scrolls = await page.locator("[data-slot=select-list]").evaluate((el) => el.scrollHeight > el.clientHeight + 1)
    expect(scrolls).toBe(true)
  })

  test("at 320px the list stays inside the screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await open(page)
    const trigger = page.getByRole("combobox", { name: "Fruit" }).first()
    await trigger.focus()
    await page.keyboard.press("ArrowDown")
    await expect(list(page)).toBeVisible()
    const popup = await box(page.locator("[data-slot=select-content]"))
    expect(popup.x).toBeGreaterThanOrEqual(0)
    expect(popup.x + popup.width).toBeLessThanOrEqual(320)
  })

  test("in forced colors the list has a visible edge and the highlighted item Highlight", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    const trigger = page.getByRole("combobox", { name: "Fruit" }).first()
    await trigger.focus()
    await page.keyboard.press("ArrowDown")
    const popup = page.locator("[data-slot=select-content]")
    await expect(popup).toBeVisible()
    expect(parseFloat(await css(popup, "border-top-width"))).toBeGreaterThanOrEqual(1)
    const lit = list(page).getByRole("option", { name: "Banana" })
    const [bg, highlight] = await Promise.all([
      css(lit, "background-color"),
      page.evaluate(() => {
        const probe = document.createElement("div")
        probe.style.backgroundColor = "Highlight"
        document.body.append(probe)
        const out = getComputedStyle(probe).backgroundColor
        probe.remove()
        return out
      }),
    ])
    expect(bg).toBe(highlight)
  })

  test("in forced colors the item under the pointer takes Highlight and HighlightText", async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium" || isMobile, "forced colors emulation is Chromium only; a phone has no pointer")
    await page.emulateMedia({ forcedColors: "active" })
    await page.getByRole("combobox", { name: "Fruit" }).first().click()
    const item = list(page).getByRole("option", { name: "Apple", exact: true })
    await item.hover()
    await expect(item).toHaveAttribute("data-highlighted", "")
    expect(await css(item, "background-color")).toBe(await resolveColor(page, "Highlight"))
    expect(await css(item, "color")).toBe(await resolveColor(page, "HighlightText"))
  })

  test("in a Dialog the list opens above it, the first Escape closes only the list, the second the dialog", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await page.goto("/docs/components/dialog")
    await page.getByRole("button", { name: "Edit project" }).first().click()
    const dialog = page.getByRole("dialog", { name: "Edit project" })
    await expect(dialog).toBeVisible()
    const trigger = dialog.getByRole("combobox", { name: "Visibility" })
    await trigger.focus()
    await page.keyboard.press("ArrowDown")
    await expect(list(page)).toBeVisible()
    const item = await list(page).getByRole("option").first().evaluate((el) => {
      const r = el.getBoundingClientRect()
      return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === el || el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
    })
    expect(item, "the list is on top of the dialog").toBe(true)
    await page.keyboard.press("Escape")
    await expect(list(page)).toBeHidden()
    await expect(dialog).toBeVisible()
    await expect(trigger).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
  })

  test("with alignItemWithTrigger={false} the list opens 6 below, lined up with the trigger", async ({ page }) => {
    const trigger = page.getByRole("combobox", { name: "Sort", exact: true })
    await trigger.scrollIntoViewIfNeeded()
    await trigger.click()
    await expect(list(page)).toBeVisible()
    const popup = page.locator("[data-slot=select-content]")
    await expect(popup).toHaveAttribute("data-side", "bottom")
    const t = await box(trigger)
    await expect.poll(async () => Math.round((await box(popup)).y - (t.y + t.height))).toBe(6)
    expect(Math.abs((await box(popup)).x - t.x)).toBeLessThanOrEqual(1)
  })

  test("the trigger's focus outline is 2px and shows at once", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    const trigger = page.getByRole("combobox", { name: "Fruit" }).first()
    await trigger.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(trigger).toBeFocused()
    // Sampled at once: no transition fades it in.
    expect(await css(trigger, "outline-width")).toBe("2px")
    expect(await css(trigger, "outline-style")).toBe("solid")
  })

  test("a read-only trigger keeps the default cursor and no hover, opens to look, and keeps its value", { tag: "@enhancement" }, async ({ page }) => {
    const trigger = page.getByRole("combobox", { name: "Billing currency" })
    await trigger.scrollIntoViewIfNeeded()
    expect(await css(trigger, "cursor")).toBe("default")
    const rest = await css(trigger, "box-shadow")
    await trigger.hover()
    expect(await css(trigger, "box-shadow")).toBe(rest)
    await trigger.click()
    await expect(list(page)).toBeVisible()
    await list(page).getByRole("option", { name: "US dollar (USD)" }).click()
    await page.keyboard.press("Escape")
    await expect(list(page)).toBeHidden()
    await expect(trigger).toHaveText(/Euro \(EUR\)/)
  })
})

test.describe("Select · fixture", () => {
  test("the browser submits the chosen value, every value with multiple, and a read-only one", async ({ page }) => {
    await page.goto("/fixtures/select")
    const several = page.getByRole("combobox", { name: "Several" })
    await several.click()
    for (const name of ["Apple", "Grapes"]) await list(page).getByRole("option", { name, exact: true }).click()
    await page.keyboard.press("Escape")
    await expect(list(page)).toBeHidden()
    await page.getByRole("button", { name: "Send" }).click()
    await expect(page.getByRole("status", { name: "Sent" })).toHaveText(
      "single=banana&several=apple&several=grapes&kept=grapes",
    )
  })

  test("at the bottom of the screen the list stays on screen and keeps the chosen item in view", async ({ page, isMobile }) => {
    test.skip(isMobile, "touch opens below or above by Floating UI's flip, measured on the docs page")
    await page.goto("/fixtures/select")
    const trigger = page.getByRole("combobox", { name: "At the bottom" })
    await trigger.scrollIntoViewIfNeeded()
    await trigger.click()
    await expect(list(page)).toBeVisible()
    const viewport = page.viewportSize()!
    await expect.poll(async () => {
      const popup = await box(page.locator("[data-slot=select-content]"))
      return popup.y >= 0 && popup.y + popup.height <= viewport.height
    }).toBe(true)
    await expect(list(page).getByRole("option", { name: "Apple", exact: true })).toBeInViewport()
  })
})

test.describe("Select · right to left", () => {
  test("in an RTL box the list below lines up with the trigger's right edge", async ({ page }) => {
    await page.goto("/fixtures/select/kitchen-sink")
    const trigger = page.getByRole("combobox", { name: "الفاكهة" })
    await trigger.scrollIntoViewIfNeeded()
    await trigger.click()
    const popup = page.locator("[data-slot=select-content]")
    await expect(popup).toBeVisible()
    const t = await box(trigger)
    await expect.poll(async () => {
      const p = await box(popup)
      return Math.abs(p.x + p.width - (t.x + t.width))
    }).toBeLessThanOrEqual(1)
  })
})
