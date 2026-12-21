import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/sheet/kitchen-sink): each trigger opens its
// sheet, Escape closes it and focus goes back to the trigger, and nothing writes to
// the console.

test("every variant opens its sheet and closes it, with no console errors", async ({ page, isMobile }) => {
  test.skip(isMobile, "Escape and keyboard focus")
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/sheet/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(11)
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
      // Focus is inside the sheet (or on it).
      await expect
        .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)), { message: name })
        .toBe(true)
      await expect(dialog, name).toHaveAttribute("data-slot", "sheet-content")
      await page.keyboard.press("Escape")
      await expect(dialog, name).toBeHidden()
      await expect(trigger, name).toBeFocused()
      opened++
    }
  }
  expect(opened).toBe(14)
  expect(errors).toEqual([])
})
