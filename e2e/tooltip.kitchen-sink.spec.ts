import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/tooltip/kitchen-sink): each trigger shows its
// tooltip on focus, Escape hides it with focus staying on the trigger, and nothing
// writes to the console. Tooltips open on hover and focus only, so not on a phone.

test("every trigger shows its tooltip on focus and hides it on Escape, with no console errors", async ({ page, isMobile }) => {
  test.skip(isMobile, "tooltips open on hover and focus, not on a tap")
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/tooltip/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(6)
  let shown = 0
  for (const variant of await variants.all()) {
    for (const trigger of await variant.getByRole("button").all()) {
      const name = `${await variant.getAttribute("data-variant")} › ${await trigger.innerText()}`
      await trigger.focus()
      const tip = page.locator("[role=tooltip][data-open]")
      await expect(tip, name).toHaveCount(1)
      await expect(tip, name).toBeVisible()
      await page.keyboard.press("Escape")
      await expect(tip, name).toHaveCount(0)
      await expect(trigger, name).toBeFocused()
      shown++
    }
  }
  expect(shown).toBeGreaterThan(8)
  expect(errors).toEqual([])
})
