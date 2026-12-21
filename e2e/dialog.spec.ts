import { expect, test, type Locator, type Page } from "@playwright/test"
import { css } from "./helpers"

// Dialog in a real browser, what jsdom cannot do or measure: where a click lands,
// focus as the browser moves it, the scroll lock, sizes and radii, the backdrop's
// colour, the × on the title's line, a nested dialog stepping back, RTL, forced
// colors and 320px. The rest of its list is in tests/dialog.test.tsx.

const box = async (locator: Locator) => (await locator.boundingBox())!

async function openFixture(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto("/fixtures/dialog")
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

async function rename(page: Page) {
  await page.getByRole("button", { name: "Rename", exact: true }).click()
  const dialog = page.getByRole("dialog", { name: "Rename project" })
  await expect(dialog).toBeVisible()
  // Wait for the 150ms opening to finish, so sizes are final.
  await expect.poll(() => css(dialog, "opacity")).toBe("1")
  return dialog
}

test.describe("Dialog", () => {
  test("keeps Tab and Shift+Tab inside the dialog as the browser moves focus", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openFixture(page)
    const dialog = await rename(page)
    const name = dialog.getByRole("textbox", { name: "Name" })
    await expect(name).toBeFocused()
    const order = ["Cancel", "Save", "Close"]
    for (const button of order) {
      await page.keyboard.press("Tab")
      await expect(dialog.getByRole("button", { name: button })).toBeFocused()
    }
    await page.keyboard.press("Tab")
    await expect(name).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused()
  })

  test("stops a click from reaching the page behind: it lands on the backdrop and closes the dialog", async ({ page }) => {
    await openFixture(page)
    const behind = page.getByRole("button", { name: "Behind" })
    const target = await box(behind)
    await rename(page)
    await page.mouse.click(target.x + target.width / 2, target.y + target.height / 2)
    await expect(page.getByRole("dialog")).toBeHidden()
    await expect(page.getByLabel("Clicks behind")).toHaveText("0")
  })

  test("covers the page with a backdrop, darker in dark mode", async ({ page }) => {
    for (const [theme, alpha] of [
      ["light", 0.2],
      ["dark", 0.7],
    ] as const) {
      await openFixture(page, theme)
      await rename(page)
      const overlay = page.locator("[data-slot=dialog-overlay]")
      await expect.poll(() => css(overlay, "opacity")).toBe("1")
      const overlayBox = await box(overlay)
      const viewport = page.viewportSize()!
      expect(overlayBox.width).toBe(viewport.width)
      expect(overlayBox.height).toBe(viewport.height)
      const colour = await css(overlay, "background-color")
      const parts = colour.match(/[\d.]+/g)!.map(Number)
      expect(parts.slice(0, 3), theme).toEqual([0, 0, 0])
      expect(parts[3], theme).toBeCloseTo(alpha, 2)
    }
  })

  test("never scrolls the page behind while it is open", async ({ page, isMobile }) => {
    test.skip(isMobile, "a wheel")
    await openFixture(page)
    await rename(page)
    const before = await page.evaluate(() => window.scrollY)
    await page.mouse.move(10, 10)
    await page.mouse.wheel(0, 800)
    await page.waitForTimeout(200)
    expect(await page.evaluate(() => window.scrollY)).toBe(before)
  })

  test("is 448 wide and centred from sm, 16 from the edges on a phone, rounded 16", async ({ page }) => {
    await openFixture(page)
    const dialog = await rename(page)
    const viewport = page.viewportSize()!
    const { x, y, width, height } = await box(dialog)
    expect(width).toBe(viewport.width >= 640 ? 448 : viewport.width - 32)
    expect(Math.abs(x + width / 2 - viewport.width / 2)).toBeLessThanOrEqual(1)
    expect(Math.abs(y + height / 2 - viewport.height / 2)).toBeLessThanOrEqual(1)
    expect(await css(dialog, "border-top-left-radius")).toBe("16px")
  })

  test("keeps the × in its corner while a dialog taller than the screen scrolls, where a press reaches it", { tag: "@enhancement" }, async ({ page }) => {
    await openFixture(page)
    await page.getByRole("button", { name: "Tall", exact: true }).click()
    const dialog = page.getByRole("dialog", { name: "Terms of service" })
    await expect(dialog).toBeVisible()
    await expect.poll(() => css(dialog, "opacity")).toBe("1")
    const close = dialog.getByRole("button", { name: "Close" })
    const place = async () => {
      const area = await box(dialog)
      const button = await box(close)
      return [Math.round(button.y - area.y), Math.round(area.x + area.width - (button.x + button.width))]
    }
    expect(await place()).toEqual([20, 20])
    expect(await dialog.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
    await dialog.evaluate((el) => el.scrollTo(0, 400))
    await expect.poll(() => dialog.evaluate((el) => el.scrollTop)).toBe(400)
    expect(await place()).toEqual([20, 20])
    const button = await box(close)
    await page.mouse.click(button.x + button.width / 2, button.y + button.height / 2)
    await expect(dialog).toBeHidden()
  })

  test("puts the ×'s glyph on the title's line, at the end", async ({ page }) => {
    await openFixture(page)
    const dialog = await rename(page)
    const title = await box(dialog.getByRole("heading", { name: "Rename project" }))
    const glyph = await box(dialog.getByRole("button", { name: "Close" }).locator("svg"))
    const popup = await box(dialog)
    expect(Math.abs(glyph.y + glyph.height / 2 - (title.y + title.height / 2))).toBeLessThanOrEqual(1)
    expect(glyph.width).toBe(14)
    // 20 from the end, and the button 32 square around it.
    const close = await box(dialog.getByRole("button", { name: "Close" }))
    expect(close.width).toBe(32)
    expect(Math.round(popup.x + popup.width - (close.x + close.width))).toBe(20)
  })

  test("in RTL puts the × at the top left and the actions at the left", async ({ page }) => {
    await openFixture(page)
    await page.getByRole("button", { name: "فتح الحوار" }).click()
    const dialog = page.getByRole("dialog", { name: "مغادرة المشروع؟" })
    await expect.poll(() => css(dialog, "opacity")).toBe("1")
    const popup = await box(dialog)
    const close = await box(dialog.getByRole("button", { name: "إغلاق" }))
    expect(Math.round(close.x - popup.x)).toBe(20)
    const footer = await box(dialog.locator("[data-slot=dialog-footer]"))
    const buttons = dialog.locator("[data-slot=dialog-footer] > *")
    if (page.viewportSize()!.width >= 640) {
      // The actions sit at the end, the left: the primary, last in the DOM, against
      // the left edge, the secondary to its right.
      const first = await box(buttons.first())
      const last = await box(buttons.last())
      expect(last.x - footer.x).toBeCloseTo(0, 0)
      expect(first.x).toBeGreaterThan(last.x)
    }
  })

  test("stacks the footer at 320, full width, the primary on top", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openFixture(page)
    const dialog = await rename(page)
    const cancel = await box(dialog.getByRole("button", { name: "Cancel" }))
    const save = await box(dialog.getByRole("button", { name: "Save" }))
    expect(save.y).toBeLessThan(cancel.y)
    expect(save.width).toBe(cancel.width)
    expect(Math.round(cancel.y - (save.y + save.height))).toBe(8)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })

  test("focuses the dialog itself when scroll=\"outside\" makes it taller than the screen, so it opens at the top", async ({ page, isMobile }) => {
    test.skip(isMobile, "touch focuses the dialog anyway")
    await page.setViewportSize({ width: 800, height: 480 })
    await openFixture(page)
    await page.getByRole("button", { name: "What's new" }).click()
    const dialog = page.getByRole("dialog", { name: "What's new" })
    await expect(dialog).toBeFocused()
    expect((await box(dialog)).height).toBeGreaterThan(480)
    const viewport = page.locator("[data-slot=dialog-viewport]")
    expect(await viewport.evaluate((el) => el.scrollTop)).toBe(0)
    // The title is on screen.
    expect((await box(dialog.getByRole("heading", { name: "What's new" }))).y).toBeGreaterThanOrEqual(0)
  })

  test("steps back while an alert is nested over it: 10% smaller, 20 lower, one backdrop", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "the width differs on a phone; the step is the same")
    await openFixture(page)
    await page.getByRole("button", { name: "Rename project" }).click()
    // By its slot: under the alert it is hidden from readers, so no role finds it.
    const dialog = page.locator("[data-slot=dialog-content]")
    await expect.poll(() => css(dialog, "opacity")).toBe("1")
    const before = await box(dialog)
    await dialog.getByRole("textbox", { name: "Name" }).fill("Yolk 2")
    await page.keyboard.press("Escape")
    const alert = page.getByRole("alertdialog", { name: "Discard changes?" })
    await expect(alert).toBeVisible()
    await expect.poll(async () => Math.round((await box(dialog)).width)).toBe(Math.round(before.width * 0.9))
    const after = await box(dialog)
    // The centre moves 20 down; the scale keeps the centre where it was.
    expect(Math.round(after.y + after.height / 2 - (before.y + before.height / 2))).toBe(20)
    expect(await page.locator("[data-slot=dialog-overlay], [data-slot=alert-dialog-overlay]").count()).toBe(1)
    // Polled: the dimming is a transition, read a frame early as brightness(0.950001).
    await expect.poll(() => css(dialog, "filter")).toContain("brightness(0.95)")
  })

  test("draws its edge in CanvasText under forced colors", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" })
    await openFixture(page)
    const dialog = await rename(page)
    expect(await css(dialog, "border-top-style")).toBe("solid")
    expect(await css(dialog, "border-top-width")).toBe("1px")
  })

  test("shows the focus outline on the first control when opened from the keyboard", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openFixture(page)
    await page.getByRole("button", { name: "Rename", exact: true }).focus()
    await page.keyboard.press("Enter")
    const dialog = page.getByRole("dialog", { name: "Rename project" })
    await expect(dialog.getByRole("textbox", { name: "Name" })).toBeFocused()
    await page.keyboard.press("Tab")
    const cancel = dialog.getByRole("button", { name: "Cancel" })
    await expect(cancel).toBeFocused()
    expect(await css(cancel, "outline-style")).toBe("solid")
    expect(await css(cancel, "outline-width")).toBe("2px")
  })

  test("with Tabs inside keeps its place and height on every tab, and only the shown panel takes focus and clicks", async ({ page, isMobile }) => {
    await page.goto("/docs/components/dialog")
    await page.getByRole("button", { name: "Settings", exact: true }).click()
    const dialog = page.getByRole("dialog", { name: "Settings" })
    await expect(dialog).toBeVisible()
    await expect.poll(() => css(dialog, "opacity")).toBe("1")
    await expect.poll(() => css(dialog, "scale")).toMatch(/^(none|1)$/)
    const first = await box(dialog)
    for (const name of ["Notifications", "Security", "Account"]) {
      await dialog.getByRole("tab", { name }).click()
      const now = await box(dialog)
      expect(now.y, name).toBe(first.y)
      expect(now.height, name).toBe(first.height)
    }
    // The Account panel is shown; the taller hidden panels lie over it but take no clicks.
    const nameField = dialog.getByRole("textbox", { name: "Name" })
    await nameField.click()
    await expect(nameField).toBeFocused()
    if (isMobile) return
    // Tab goes into the shown panel (it takes focus itself), then its field; never a hidden one.
    await dialog.getByRole("tab", { name: "Account" }).focus()
    await page.keyboard.press("Tab")
    await expect(dialog.getByRole("tabpanel", { name: "Account" })).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(nameField).toBeFocused()
  })
})
