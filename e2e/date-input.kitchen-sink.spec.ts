import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/date-input/kitchen-sink): each field that is
// neither disabled nor read-only takes a whole date typed from its first part and holds
// it, the others keep theirs, and nothing writes to the console.

test("every variant takes a typed date in each field it can, with no console errors", async ({ page }) => {
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/date-input/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(15)
  let typed = 0
  for (const variant of await variants.all()) {
    const where = await variant.getAttribute("data-variant")
    for (const field of await variant.locator("[data-slot=date-input]").all()) {
      const value = field.locator("input[aria-hidden=true]")
      const first = field.getByRole("spinbutton").first()
      const was = await value.inputValue()
      if ((await first.isDisabled()) || (await first.getAttribute("readonly")) !== null) {
        if (!(await first.isDisabled())) await first.focus()
        await page.keyboard.type("1")
        await expect(value, where!).toHaveValue(was)
        continue
      }
      await first.focus()
      // Enough of one digit to fill every part in any order: 11/11/1111, 11:11:11.
      await page.keyboard.type("1".repeat(14))
      await expect(value, where!).toHaveValue(/^1111-11-11/)
      typed++
    }
  }
  expect(typed).toBeGreaterThan(15)
  expect(errors).toEqual([])
})
