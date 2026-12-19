import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/date-picker/kitchen-sink): each calendar a
// person can open opens, takes a pick or Escape, closes and hands focus back to its
// button; a read-only or disabled one stays shut; nothing writes to the console.

test("every variant opens its calendar, picks or closes, and returns focus, with no console errors", async ({ page }) => {
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/date-picker/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(19)
  const dialog = page.getByRole("dialog")
  let opened = 0
  for (const variant of await variants.all()) {
    const where = await variant.getAttribute("data-variant")
    for (const trigger of await variant.locator("[data-date-picker-trigger]").all()) {
      await trigger.scrollIntoViewIfNeeded()
      if ((await trigger.getAttribute("aria-disabled")) === "true") {
        // Playwright waits for an aria-disabled element to be enabled; a person can still click it.
        await trigger.click({ force: true })
        await expect(dialog, where!).toBeHidden()
        continue
      }
      await trigger.click()
      await expect(dialog, where!).toBeVisible()
      await expect(trigger, where!).toHaveAttribute("aria-expanded", "true")
      await page.keyboard.press("Escape")
      await expect(dialog, where!).toBeHidden()
      await expect(trigger, where!).toBeFocused()
      opened++
    }
  }
  expect(opened).toBeGreaterThan(14)
  expect(errors).toEqual([])
})
