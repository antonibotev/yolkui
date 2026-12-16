import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/input/kitchen-sink): each text field that is
// neither disabled nor read-only takes typing and gives it back, the others keep their
// value, and nothing writes to the console.

test("every variant types into each field it can, never a disabled or read-only one, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/input/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(9)
  let typed = 0
  for (const variant of await variants.all()) {
    for (const field of await variant.locator("input[data-slot=input-control]:not([type=file]):not([type=number])").all()) {
      const name = `${await variant.getAttribute("data-variant")} › ${await field.getAttribute("aria-label") ?? (await field.getAttribute("id"))}`
      const was = await field.inputValue()
      if ((await field.isDisabled()) || (await field.getAttribute("readonly")) !== null) {
        await field.click({ force: true })
        await page.keyboard.type("x")
        await expect(field, name).toHaveValue(was)
        continue
      }
      await field.fill("typed")
      await expect(field, name).toHaveValue("typed")
      await field.fill(was)
      typed++
    }
  }
  expect(typed).toBeGreaterThan(15)
  expect(errors).toEqual([])
})
