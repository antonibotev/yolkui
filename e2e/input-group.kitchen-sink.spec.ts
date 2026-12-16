import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/input-group/kitchen-sink): each field that is
// neither disabled nor read-only takes typing and gives it back, the others keep their
// value, each button runs, and nothing writes to the console.

test("every variant types into each field it can and presses each button, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/input-group/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(6)
  let typed = 0
  for (const variant of await variants.all()) {
    const where = await variant.getAttribute("data-variant")
    for (const field of await variant.locator("input[data-slot=input-group-control]").all()) {
      const was = await field.inputValue()
      if ((await field.isDisabled()) || (await field.getAttribute("readonly")) !== null) {
        await field.click({ force: true })
        await page.keyboard.type("x")
        await expect(field, where!).toHaveValue(was)
        continue
      }
      await field.fill("typed")
      await expect(field, where!).toHaveValue("typed")
      await field.fill(was)
      typed++
    }
    for (const button of await variant.locator("[data-slot=input-group-button]").all()) await button.click()
  }
  expect(typed).toBeGreaterThan(6)
  expect(errors).toEqual([])
})
