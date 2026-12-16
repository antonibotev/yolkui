import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/segmented-control/kitchen-sink): a click on each
// item selects it, a disabled or read-only one never changes, every control keeps one
// selected item, and nothing writes to the console.

test("every item selects on a click, a disabled or read-only one never does, with no console errors", async ({ page }) => {
  // Dozens of clicks: the slower engines on a CI runner need more than 30 seconds.
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/segmented-control/kitchen-sink")

  expect(await page.locator("section[data-variant]").count()).toBe(10)
  let selected = 0
  for (const group of await page.getByRole("radiogroup").all()) {
    const fixed = (await group.getAttribute("aria-readonly")) === "true" || (await group.getAttribute("aria-disabled")) === "true"
    for (const item of await group.getByRole("radio").all()) {
      const name = (await item.getAttribute("aria-label")) ?? (await item.innerText())
      const was = await item.getAttribute("aria-checked")
      const inactive = fixed || (await item.getAttribute("aria-disabled")) === "true"
      await item.click({ force: inactive })
      if (inactive) await expect(item, name).toHaveAttribute("aria-checked", was!)
      else {
        await expect(item, name).toHaveAttribute("aria-checked", "true")
        selected++
      }
      await expect(group.locator("[aria-checked=true]"), name).toHaveCount(1)
    }
  }
  expect(selected).toBeGreaterThan(30)
  expect(errors).toEqual([])
})
