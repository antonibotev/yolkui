import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/select/kitchen-sink): each trigger opens its
// list on its chosen item and closes it again with Escape, focus back on the trigger;
// a disabled one opens nothing; and nothing writes to the console.

test("every variant opens its list and closes it, with no console errors", async ({ page, isMobile }) => {
  test.skip(isMobile, "Escape and keyboard focus")
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/select/kitchen-sink")

  const variants = page.locator("[data-variant]")
  expect(await variants.count()).toBe(18)
  const list = page.getByRole("listbox")
  let opened = 0
  for (const variant of await variants.all()) {
    for (const trigger of await variant.locator("[data-slot=select-trigger]").all()) {
      const name = `${await variant.getAttribute("data-variant")} › ${await trigger.getAttribute("aria-label") ?? (await trigger.innerText())}`
      await trigger.scrollIntoViewIfNeeded()
      if ((await trigger.getAttribute("aria-disabled")) === "true") {
        // Playwright waits for an aria-disabled element to be enabled; a person can still click it.
        await trigger.click({ force: true })
        await expect(list, name).toBeHidden()
        await expect(trigger, name).toHaveAttribute("aria-expanded", "false")
        continue
      }
      await trigger.click()
      await expect(list, name).toBeVisible()
      await expect(trigger, name).toHaveAttribute("aria-expanded", "true")
      const chosen = list.getByRole("option", { selected: true }).first()
      if (await chosen.count()) await expect(chosen, name).toBeFocused()
      await page.keyboard.press("Escape")
      await expect(list, name).toBeHidden()
      await expect(trigger, name).toBeFocused()
      opened++
    }
  }
  expect(opened).toBeGreaterThan(25)
  expect(errors).toEqual([])
})
