import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/textarea/kitchen-sink): each field that is
// neither disabled nor read-only takes typing and gives it back, the others keep their
// text, and nothing writes to the console.

test("every variant types into each field it can, never a disabled or read-only one, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/textarea/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(5)
  let typed = 0
  for (const variant of await variants.all()) {
    const where = (await variant.getAttribute("data-variant"))!
    for (const field of await variant.locator("textarea").all()) {
      const was = await field.inputValue()
      if ((await field.isDisabled()) || (await field.getAttribute("readonly")) !== null) {
        await field.click({ force: true })
        await page.keyboard.type("x")
        await expect(field, where).toHaveValue(was)
        continue
      }
      await field.fill("typed\nover two lines")
      await expect(field, where).toHaveValue("typed\nover two lines")
      await field.fill(was)
      typed++
    }
  }
  expect(typed).toBe(5)
  expect(errors).toEqual([])
})
