import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/radio-group/kitchen-sink): each radio that
// can change is picked by a click, a disabled or read-only one never is, and nothing
// writes to the console.

test("every variant picks each radio it can, never a disabled or read-only one, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/radio-group/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(11)
  let picked = 0
  for (const variant of await variants.all()) {
    const group = variant.getByRole("radiogroup")
    const readOnly = (await group.getAttribute("aria-readonly")) === "true"
    for (const radio of await variant.locator("[data-slot=radio-group-item]").all()) {
      const name = `${await variant.getAttribute("data-variant")} › ${await radio.evaluate((el) => el.closest("label")?.textContent ?? el.id)}`
      const was = (await radio.getAttribute("aria-checked"))!
      const fixed = readOnly || (await radio.getAttribute("aria-disabled")) === "true"
      // Playwright waits for an aria-disabled element to be enabled; a person can still click it.
      await radio.click({ force: fixed })
      if (fixed) {
        await expect(radio, name).toHaveAttribute("aria-checked", was)
        continue
      }
      await expect(radio, name).toHaveAttribute("aria-checked", "true")
      // Exactly one is checked in its group.
      await expect(group.locator('[aria-checked="true"]'), name).toHaveCount(1)
      picked++
    }
  }
  expect(picked).toBeGreaterThan(15)
  expect(errors).toEqual([])
})
