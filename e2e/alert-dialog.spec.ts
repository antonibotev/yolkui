import { expect, test, type Locator, type Page } from "@playwright/test"
import { css } from "./helpers"

// Alert Dialog in a real browser, what jsdom cannot do or measure: where a click
// lands, focus as the browser moves it, widths per layout and size, the tile beside or
// above the title, the answers stacked or side by side, RTL, forced colors and 320px.
// The rest of its list is in tests/alert-dialog.test.tsx.

const box = async (locator: Locator) => (await locator.boundingBox())!

async function openFixture(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto("/fixtures/alert-dialog")
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

async function openCase(page: Page, label: string) {
  await page.getByRole("button", { name: label, exact: true }).click()
  const alert = page.getByRole("alertdialog")
  await expect(alert).toBeVisible()
  // Wait for the 150ms opening to finish, so sizes are final.
  await expect.poll(() => css(alert, "opacity")).toBe("1")
  return alert
}

const wide = (page: Page) => page.viewportSize()!.width >= 640

test.describe("Alert Dialog", () => {
  test("stops a click from reaching the page behind, and stays open", async ({ page }) => {
    await openFixture(page)
    const target = await box(page.getByRole("button", { name: "Behind" }))
    await openCase(page, "Start")
    await page.mouse.click(target.x + target.width / 2, target.y + target.height / 2)
    await page.waitForTimeout(200)
    await expect(page.getByRole("alertdialog")).toBeVisible()
    await expect(page.getByLabel("Clicks behind")).toHaveText("0")
  })

  test("covers the page with Dialog's backdrop, darker in dark mode", async ({ page }) => {
    for (const [theme, alpha] of [
      ["light", 0.2],
      ["dark", 0.7],
    ] as const) {
      await openFixture(page, theme)
      await openCase(page, "Start")
      const overlay = page.locator("[data-slot=alert-dialog-overlay]")
      await expect.poll(() => css(overlay, "opacity")).toBe("1")
      const viewport = page.viewportSize()!
      const { width, height } = await box(overlay)
      expect([width, height]).toEqual([viewport.width, viewport.height])
      const parts = (await css(overlay, "background-color")).match(/[\d.]+/g)!.map(Number)
      expect(parts.slice(0, 3), theme).toEqual([0, 0, 0])
      expect(parts[3], theme).toBeCloseTo(alpha, 2)
    }
  })

  test("keeps Tab and Shift+Tab on its two answers as the browser moves focus", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openFixture(page)
    const alert = await openCase(page, "Start")
    const cancel = alert.getByRole("button", { name: "Cancel" })
    const action = alert.getByRole("button", { name: "Delete" })
    await expect(cancel).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(action).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(cancel).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(action).toBeFocused()
  })

  test("shows the focus outline on Cancel when opened from the keyboard", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openFixture(page)
    await page.getByRole("button", { name: "Start", exact: true }).focus()
    await page.keyboard.press("Enter")
    const cancel = page.getByRole("alertdialog").getByRole("button", { name: "Cancel" })
    await expect(cancel).toBeFocused()
    expect(await css(cancel, "outline-style")).toBe("solid")
    expect(await css(cancel, "outline-width")).toBe("2px")
  })

  test("is 448 wide at the start, 384 centred and 320 at sm, centred on the screen, rounded 16", async ({ page }) => {
    await openFixture(page)
    const viewport = page.viewportSize()!
    for (const [label, width] of [
      ["Start", 448],
      ["Center", 384],
      ["Small", 320],
    ] as const) {
      const alert = await openCase(page, label)
      const b = await box(alert)
      expect(b.width, label).toBe(Math.min(width, viewport.width - 32))
      expect(Math.abs(b.x + b.width / 2 - viewport.width / 2), label).toBeLessThanOrEqual(1)
      expect(Math.abs(b.y + b.height / 2 - viewport.height / 2), label).toBeLessThanOrEqual(1)
      expect(await css(alert, "border-top-left-radius")).toBe("16px")
      await page.keyboard.press("Escape")
      await expect(alert).toBeHidden()
    }
  })

  test("puts the icon beside the title at the start and above it, 16 away, when centred", async ({ page }) => {
    await openFixture(page)
    let alert = await openCase(page, "Start with icon")
    let tile = await box(alert.locator("[data-slot=alert-dialog-media]"))
    let title = await box(alert.getByRole("heading"))
    expect(tile.width).toBe(40)
    expect(tile.height).toBe(40)
    expect(Math.round(title.x - (tile.x + tile.width))).toBe(16)
    expect(Math.abs(tile.y - title.y)).toBeLessThanOrEqual(1)
    await page.keyboard.press("Escape")
    await expect(alert).toBeHidden()

    alert = await openCase(page, "Center")
    tile = await box(alert.locator("[data-slot=alert-dialog-media]"))
    title = await box(alert.getByRole("heading"))
    expect(Math.round(title.y - (tile.y + tile.height))).toBe(16)
    expect(Math.abs(tile.x + tile.width / 2 - (title.x + title.width / 2))).toBeLessThanOrEqual(1)
    expect(await css(alert.getByRole("heading"), "text-align")).toBe("center")
  })

  test("at the start puts the answers at the end, 16 apart; on a phone stacks them, the action on top", async ({ page }) => {
    await openFixture(page)
    const alert = await openCase(page, "Start")
    const cancel = await box(alert.getByRole("button", { name: "Cancel" }))
    const action = await box(alert.getByRole("button", { name: "Delete" }))
    const popup = await box(alert)
    if (wide(page)) {
      expect(Math.round(action.x - (cancel.x + cancel.width))).toBe(16)
      expect(popup.x + popup.width - 24 - (action.x + action.width)).toBeCloseTo(0, 0)
    } else {
      expect(action.y).toBeLessThan(cancel.y)
      expect(action.width).toBe(cancel.width)
    }
  })

  test("centred, shares the row equally while both answers fit, and stacks long ones with the action on top", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openFixture(page)
    let alert = await openCase(page, "Center")
    let cancel = await box(alert.getByRole("button", { name: "Cancel" }))
    let action = await box(alert.getByRole("button", { name: "Delete" }))
    expect(Math.abs(cancel.y - action.y)).toBeLessThanOrEqual(1)
    expect(Math.abs(cancel.width - action.width)).toBeLessThanOrEqual(1)
    await page.keyboard.press("Escape")
    await expect(alert).toBeHidden()

    alert = await openCase(page, "Long labels")
    cancel = await box(alert.getByRole("button", { name: "Keep editing the draft" }))
    action = await box(alert.getByRole("button", { name: "Discard every change" }))
    const popup = await box(alert)
    expect(action.y).toBeLessThan(cancel.y)
    for (const b of [cancel, action]) {
      expect(b.x).toBeGreaterThanOrEqual(popup.x)
      expect(b.x + b.width).toBeLessThanOrEqual(popup.x + popup.width)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })

  test("in RTL puts the text at the right and the answers at the left, Cancel on the right of the two", async ({ page }) => {
    await openFixture(page)
    const alert = await openCase(page, "فتح التنبيه")
    const popup = await box(alert)
    const title = await box(alert.getByRole("heading"))
    expect(popup.x + popup.width - 24 - (title.x + title.width)).toBeCloseTo(0, 0)
    if (wide(page)) {
      const cancel = await box(alert.getByRole("button", { name: "إلغاء" }))
      const action = await box(alert.getByRole("button", { name: "حذف" }))
      expect(cancel.x).toBeGreaterThan(action.x)
      expect(Math.round(action.x - popup.x)).toBe(24)
    }
  })

  test("draws its edge in CanvasText under forced colors", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" })
    await openFixture(page)
    const alert = await openCase(page, "Start")
    expect(await css(alert, "border-top-style")).toBe("solid")
    expect(await css(alert, "border-top-width")).toBe("1px")
  })

  test("focuses the alert itself when opened by a tap, not a button", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(!isMobile, "a tap needs a touch screen")
    await openFixture(page)
    await page.getByRole("button", { name: "Start", exact: true }).tap()
    await expect(page.getByRole("alertdialog")).toBeFocused()
  })
})
