import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/label/kitchen-sink): a click on each Label
// reaches its control (toggles it, or focuses a text field), a disabled or read-only
// one stays, and nothing writes to the console.

test("every Label reaches its control, never changing a disabled or read-only one, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/label/kitchen-sink")

  expect(await page.locator("section[data-variant]").count()).toBe(5)
  let reached = 0
  for (const label of await page.locator("[data-slot=label]").all()) {
    const id = (await label.getAttribute("for"))!
    const control = page.locator(`[id="${id}"]`)
    const text = (await label.innerText()).trim()
    const isText = await control.evaluate((el) => el instanceof HTMLInputElement && !["checkbox", "radio"].includes(el.type))
    if (isText) {
      await label.click()
      await expect(control, text).toBeFocused()
      reached++
      continue
    }
    // Base UI puts the id on the hidden input; the visible control is just before it.
    const visible = control.locator("xpath=preceding-sibling::*[1]")
    const was = (await visible.getAttribute("aria-checked"))!
    const fixed = (await visible.getAttribute("aria-disabled")) === "true" || (await visible.getAttribute("data-readonly")) !== null
    await label.click({ force: fixed })
    if (fixed) {
      await expect(visible, text).toHaveAttribute("aria-checked", was)
      continue
    }
    if (was === "false" || (await visible.getAttribute("role")) !== "radio") await expect(visible, text).not.toHaveAttribute("aria-checked", was)
    reached++
  }
  expect(reached).toBeGreaterThan(4)
  expect(errors).toEqual([])
})
