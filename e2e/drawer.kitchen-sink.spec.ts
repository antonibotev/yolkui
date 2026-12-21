import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/drawer/kitchen-sink): each trigger opens its
// drawer, Escape closes it and focus goes back to the trigger, and nothing writes to
// the console.

test("every variant opens its drawer and closes it, with no console errors", async ({ page, isMobile }) => {
  test.skip(isMobile, "Escape and keyboard focus")
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/drawer/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(15)
  let opened = 0
  for (const variant of await variants.all()) {
    const variantName = await variant.getAttribute("data-variant")
    for (const trigger of await variant.locator('[aria-haspopup="dialog"]').all()) {
      const name = `${variantName} › ${await trigger.innerText()}`
      await trigger.scrollIntoViewIfNeeded()
      await trigger.click()
      const dialog = page.getByRole("dialog")
      await expect(dialog, name).toBeVisible()
      await expect(trigger, name).toHaveAttribute("aria-expanded", "true")
      // Focus is inside the drawer (or on it).
      await expect
        .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)), { message: name })
        .toBe(true)
      await page.keyboard.press("Escape")
      await expect(dialog, name).toBeHidden()
      await expect(trigger, name).toBeFocused()
      opened++
    }
  }
  expect(opened).toBe(18)
  expect(errors).toEqual([])
})
