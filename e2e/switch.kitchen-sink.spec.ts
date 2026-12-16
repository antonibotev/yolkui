import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/switch/kitchen-sink): each switch that can
// change toggles on a click and back, a disabled or read-only one never changes, and
// nothing writes to the console.

test("every variant toggles each switch and back, a disabled or read-only one stays, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/switch/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(10)
  let toggled = 0
  for (const variant of await variants.all()) {
    for (const control of await variant.locator("[data-slot=switch]").all()) {
      const name = `${await variant.getAttribute("data-variant")} › ${await control.getAttribute("id")}`
      const was = (await control.getAttribute("aria-checked"))!
      const fixed = (await control.getAttribute("aria-disabled")) === "true" || (await control.getAttribute("aria-readonly")) === "true"
      // Playwright waits for an aria-disabled element to be enabled; a person can still click it.
      await control.click({ force: fixed })
      if (fixed) {
        await expect(control, name).toHaveAttribute("aria-checked", was)
        continue
      }
      await expect(control, name).not.toHaveAttribute("aria-checked", was)
      await control.click()
      await expect(control, name).toHaveAttribute("aria-checked", was)
      toggled++
    }
  }
  expect(toggled).toBeGreaterThan(10)
  expect(errors).toEqual([])
})
