import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/accordion/kitchen-sink): each heading opens
// its section and closes it again, a disabled one does neither, and nothing writes to
// the console.

test("every variant opens and closes each section, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/accordion/kitchen-sink")

  const variants = page.locator("[data-variant]")
  expect(await variants.count()).toBe(11)
  let pressed = 0
  for (const variant of await variants.all()) {
    for (const trigger of await variant.locator("[data-slot=accordion-trigger]").all()) {
      const name = `${await variant.getAttribute("data-variant")} › ${await trigger.innerText()}`
      const was = await trigger.getAttribute("aria-expanded")
      const panel = page.locator(`[aria-labelledby="${await trigger.getAttribute("id")}"]`)
      if ((await trigger.getAttribute("aria-disabled")) === "true") {
        // Playwright waits for an aria-disabled element to be enabled; a person can still click it.
        await trigger.click({ force: true })
        await expect(trigger, name).toHaveAttribute("aria-expanded", was!)
        continue
      }
      await trigger.click()
      const now = was === "true" ? "false" : "true"
      await expect(trigger, name).toHaveAttribute("aria-expanded", now)
      if (now === "true") await expect(panel, name).toBeVisible()
      else await expect(panel, name).toBeHidden()
      await trigger.click()
      await expect(trigger, name).toHaveAttribute("aria-expanded", was!)
      pressed++
    }
  }
  expect(pressed).toBeGreaterThan(20)
  expect(errors).toEqual([])
})
