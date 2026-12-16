import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/field/kitchen-sink): each enabled field takes
// typing, every control is named, and nothing writes to the console.

test("every variant names each control and takes typing in each enabled field, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/field/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(9)
  let typed = 0
  for (const variant of await variants.all()) {
    const where = (await variant.getAttribute("data-variant"))!
    for (const control of await variant.locator("input:not([type=checkbox]):not([aria-hidden=true]), [role=checkbox], [role=switch]").all()) {
      const name = await control.evaluate((el) => {
        const labelledBy = el.getAttribute("aria-labelledby")
        return (
          el.getAttribute("aria-label") ??
          (labelledBy ? document.getElementById(labelledBy)?.textContent : null) ??
          (el.id ? document.querySelector(`label[for="${el.id}"]`)?.textContent : null) ??
          ""
        )
      })
      expect(name.trim(), where).not.toBe("")
      if ((await control.evaluate((el) => el.tagName)) !== "INPUT" || (await control.isDisabled())) continue
      await control.fill("typed")
      await expect(control, where).toHaveValue("typed")
      typed++
    }
  }
  expect(typed).toBeGreaterThan(5)
  expect(errors).toEqual([])
})
