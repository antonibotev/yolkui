import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/toggle/kitchen-sink): each toggle switches on
// a click and back, a disabled one never does, and nothing writes to the console.

test("every toggle switches and switches back, a disabled one stays, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/toggle/kitchen-sink")

  expect(await page.locator("section[data-variant]").count()).toBe(8)
  let switched = 0
  for (const toggle of await page.locator("[data-slot=toggle]").all()) {
    const name = (await toggle.getAttribute("aria-label")) ?? (await toggle.innerText())
    const was = (await toggle.getAttribute("aria-pressed"))!
    const disabled = (await toggle.getAttribute("aria-disabled")) === "true"
    await toggle.click({ force: disabled })
    if (disabled) {
      await expect(toggle, name).toHaveAttribute("aria-pressed", was)
      continue
    }
    await expect(toggle, name).not.toHaveAttribute("aria-pressed", was)
    await toggle.click()
    await expect(toggle, name).toHaveAttribute("aria-pressed", was)
    switched++
  }
  expect(switched).toBeGreaterThan(12)
  expect(errors).toEqual([])
})
