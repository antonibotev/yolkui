import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/native-select/kitchen-sink): each enabled
// select takes every option it offers and goes back, a disabled one stays, and nothing
// writes to the console.

test("every variant picks each option of each select and goes back, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/native-select/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(10)
  let picked = 0
  for (const variant of await variants.all()) {
    const where = (await variant.getAttribute("data-variant"))!
    for (const select of await variant.locator("select").all()) {
      const was = await select.inputValue()
      if (await select.isDisabled()) {
        await expect(select, where).toBeDisabled()
        continue
      }
      for (const value of await select.locator("option:enabled").evaluateAll((options) => options.map((o) => (o as HTMLOptionElement).value))) {
        await select.selectOption(value)
        await expect(select, where).toHaveValue(value)
        picked++
      }
      if (was) await select.selectOption(was)
    }
  }
  expect(picked).toBeGreaterThan(40)
  expect(errors).toEqual([])
})
