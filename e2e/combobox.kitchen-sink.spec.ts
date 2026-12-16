import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/combobox/kitchen-sink): each field, and
// each chips' + button, opens its list from the keyboard and closes it with Escape,
// focus back where it was; a disabled field is skipped, a read-only one opens nothing;
// and nothing writes to the console.

test("every variant opens its list and closes it, with no console errors", async ({ page, isMobile }) => {
  test.skip(isMobile, "Escape and keyboard focus")
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/combobox/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(14)
  const popup = page.locator("[data-slot=combobox-content]")
  let opened = 0
  for (const variant of await variants.all()) {
    const controls = variant.locator("[data-slot=combobox-chips-trigger], [data-slot=input-group] input[role=combobox]")
    for (const control of await controls.all()) {
      const name = `${await variant.getAttribute("data-variant")} › ${await control.getAttribute("aria-label") ?? (await control.getAttribute("id"))}`
      await control.scrollIntoViewIfNeeded()
      if (await control.isDisabled()) continue
      await control.focus()
      const chips = (await control.getAttribute("data-slot")) === "combobox-chips-trigger"
      await page.keyboard.press(chips ? "Enter" : "ArrowDown")
      if ((await control.getAttribute("aria-readonly")) === "true" || (await control.getAttribute("readonly")) !== null) {
        await expect(popup, name).toBeHidden()
        continue
      }
      await expect(popup, name).toBeVisible()
      await expect(control, name).toHaveAttribute("aria-expanded", "true")
      await page.keyboard.press("Escape")
      await expect(popup, name).toBeHidden()
      await expect(control, name).toBeFocused()
      opened++
    }
  }
  expect(opened).toBeGreaterThan(15)
  expect(errors).toEqual([])
})
