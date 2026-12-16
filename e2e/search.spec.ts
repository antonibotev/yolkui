import { expect, test } from "@playwright/test"
import { hydrated } from "./helpers"

// The docs search in a real browser: the shortcut, the keyboard, where it lands,
// its size beside the Paper board, the phone's full screen, and no errors.

test.describe("docs search", () => {
  test("opens with the shortcut, finds a page and goes to it with Enter", async ({ page, isMobile }) => {
    test.skip(isMobile, "the shortcut needs a keyboard")
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.goto("/docs/installation")
    await hydrated(page.getByRole("button", { name: "Search docs" }).first())
    await page.keyboard.press("ControlOrMeta+k")
    const dialog = page.getByRole("dialog", { name: "Search docs" })
    await expect(dialog).toBeVisible()
    const field = dialog.getByRole("combobox", { name: "Search docs" })
    await expect(field).toBeFocused()
    await field.fill("button")
    await expect(dialog.getByRole("option").first()).toHaveAttribute("data-highlighted", "")
    await expect(dialog.locator("mark").first()).toHaveText("Button")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL(/\/docs\/components\/button-group$/)
    await expect(dialog).toBeHidden()
    // Focus carries on from the new page's title, not from the search button.
    await expect(page.getByRole("heading", { level: 1, name: "Button Group" })).toBeFocused()
    expect(errors).toEqual([])
  })

  test("Escape closes it in one press, even with a query, and focus goes back to the button", async ({ page, isMobile }) => {
    test.skip(isMobile, "Escape needs a keyboard")
    await page.goto("/docs/installation")
    const trigger = page.getByRole("button", { name: "Search docs" }).first()
    await hydrated(trigger)
    await trigger.click()
    const field = page.getByRole("combobox", { name: "Search docs" })
    // A search field to the browser, so password managers never take it for a username.
    await expect(field).toHaveAttribute("type", "search")
    await field.fill("menu")
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test("goes to a section and scrolls it under the header", async ({ page }) => {
    await page.goto("/docs/installation")
    await hydrated(page.getByRole("button", { name: "Search docs" }).first())
    await page.getByRole("button", { name: "Search docs" }).locator("visible=true").click()
    const dialog = page.getByRole("dialog", { name: "Search docs" })
    await dialog.getByRole("combobox").fill("pill")
    await dialog.getByRole("option", { name: /^Button\s*Pill$/ }).click()
    await expect(page).toHaveURL(/\/docs\/components\/button#pill$/)
    await expect(page.locator("#pill")).toBeFocused()
    const top = await page.locator("#pill").evaluate((el) => el.getBoundingClientRect().top)
    expect(top).toBeGreaterThanOrEqual(56)
    expect(top).toBeLessThan(200)
  })

  test("is 560 wide, 112 from the top, with 36px rows on a desktop", async ({ page, isMobile }) => {
    test.skip(isMobile, "the phone takes the whole screen")
    await page.goto("/docs/installation")
    await hydrated(page.getByRole("button", { name: "Search docs" }).first())
    await page.getByRole("button", { name: "Search docs" }).first().click()
    const popup = page.locator("[data-slot=dialog-content]")
    await expect(page.getByRole("option").first()).toBeVisible()
    // Measured once the 150ms opening scale has finished.
    await expect.poll(async () => (await popup.boundingBox())!.width).toBe(560)
    expect((await popup.boundingBox())!.y).toBe(112)
    expect((await page.getByRole("option").nth(1).boundingBox())!.height).toBe(36)
  })

  test("takes the whole screen on a phone, with 44px rows and a close button", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/docs/installation")
    const trigger = page.getByRole("button", { name: "Search docs" }).locator("visible=true")
    await hydrated(trigger)
    await trigger.click()
    const popup = page.locator("[data-slot=dialog-content]")
    await expect(page.getByRole("option").first()).toBeVisible()
    await expect.poll(() => popup.boundingBox()).toEqual({ x: 0, y: 0, width: 390, height: 844 })
    expect((await page.getByRole("option").first().boundingBox())!.height).toBe(44)
    await page.getByRole("button", { name: "Close search" }).click()
    await expect(popup).toBeHidden()
    await expect(trigger).toBeFocused()
  })
})
