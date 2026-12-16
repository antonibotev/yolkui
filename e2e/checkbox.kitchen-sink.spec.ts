import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/checkbox/kitchen-sink): each box that can
// change toggles on a click and back, a disabled or read-only one never changes, and
// nothing writes to the console.

test("every variant toggles each box and back, a disabled or read-only one stays, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/checkbox/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(10)
  let toggled = 0
  for (const variant of await variants.all()) {
    for (const box of await variant.locator("[data-slot=checkbox]").all()) {
      const name = `${await variant.getAttribute("data-variant")} › ${await box.evaluate((el) => el.closest("label")?.textContent ?? el.getAttribute("aria-label") ?? el.id)}`
      const was = (await box.getAttribute("aria-checked"))!
      const fixed = (await box.getAttribute("aria-disabled")) === "true" || (await box.getAttribute("aria-readonly")) === "true"
      // Playwright waits for an aria-disabled element to be enabled; a person can still click it.
      await box.click({ force: fixed })
      if (fixed) {
        await expect(box, name).toHaveAttribute("aria-checked", was)
        continue
      }
      await expect(box, name).not.toHaveAttribute("aria-checked", was)
      // A parent goes mixed → all → none → mixed: click until it is back. A mixed box
      // the app clears for good (select all) stays checked or not.
      for (let i = 0; i < 3 && (await box.getAttribute("aria-checked")) !== was; i++) await box.click()
      if (!name.includes("Some rows selected")) await expect(box, name).toHaveAttribute("aria-checked", was)
      toggled++
    }
  }
  expect(toggled).toBeGreaterThan(10)
  expect(errors).toEqual([])
})
