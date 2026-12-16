import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/popover/kitchen-sink): each trigger opens its
// popover, Escape closes it and focus goes back to the trigger; a disabled one opens
// nothing; and nothing writes to the console.

test("every variant opens its popover and closes it, with no console errors", async ({ page, isMobile }) => {
  test.skip(isMobile, "Escape and keyboard focus")
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/popover/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(9)
  let opened = 0
  for (const variant of await variants.all()) {
    const variantName = await variant.getAttribute("data-variant")
    for (const trigger of await variant.locator('[aria-haspopup="dialog"]').all()) {
      const name = `${variantName} › ${await trigger.innerText()}`
      await trigger.scrollIntoViewIfNeeded()
      const dialog = page.getByRole("dialog")
      if ((await trigger.getAttribute("aria-disabled")) === "true") {
        // Playwright waits for an aria-disabled element to be enabled; a person can still click it.
        await trigger.click({ force: true })
        await expect(dialog, name).toBeHidden()
        continue
      }
      await trigger.click()
      await expect(dialog, name).toBeVisible()
      await expect(trigger, name).toHaveAttribute("aria-expanded", "true")
      await page.keyboard.press("Escape")
      await expect(dialog, name).toBeHidden()
      await expect(trigger, name).toBeFocused()
      opened++
    }
  }
  expect(opened).toBe(13)
  expect(errors).toEqual([])
})
