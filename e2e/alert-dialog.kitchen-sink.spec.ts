import { expect, test, type Locator, type Page } from "@playwright/test"

// Every variant on one page (app/fixtures/alert-dialog/kitchen-sink): each opens its
// alert with focus on Cancel, Escape closes it and focus goes back to what opened it,
// and nothing writes to the console.

async function triggerOf(page: Page, variant: Locator, name: string | null) {
  if (name !== "from a menu") return variant.locator('[aria-haspopup="dialog"]').first()
  // Opened from a menu item: open the menu, then the item.
  await variant.getByRole("button", { name: "Project actions" }).click()
  return page.getByRole("menuitem", { name: "Delete…" })
}

test("every variant opens its alert on Cancel and closes it, with no console errors", async ({ page, isMobile }) => {
  test.skip(isMobile, "Escape and keyboard focus")
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/alert-dialog/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(10)
  for (const variant of await variants.all()) {
    const name = await variant.getAttribute("data-variant")
    await variant.scrollIntoViewIfNeeded()
    const trigger = await triggerOf(page, variant, name)
    await trigger.click()
    const alert = page.getByRole("alertdialog")
    await expect(alert, name!).toBeVisible()
    await expect(alert.locator("[data-slot=alert-dialog-cancel]"), name!).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(alert, name!).toBeHidden()
    const back = name === "from a menu" ? variant.getByRole("button", { name: "Project actions" }) : trigger
    await expect(back, name!).toBeFocused()
  }
  expect(errors).toEqual([])
})
