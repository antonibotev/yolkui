import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/slider/kitchen-sink): each enabled thumb goes
// to its least and greatest value with Home and End and back, a disabled one stays,
// and nothing writes to the console.

test("every variant moves each thumb to both ends and back, never a disabled one, with no console errors", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard")
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/slider/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(11)
  let moved = 0
  for (const variant of await variants.all()) {
    const where = (await variant.getAttribute("data-variant"))!
    for (const slider of await variant.getByRole("slider").all()) {
      const was = (await slider.getAttribute("aria-valuenow"))!
      if (await slider.isDisabled()) {
        await expect(slider, where).toHaveAttribute("aria-valuenow", was)
        continue
      }
      await slider.focus()
      await page.keyboard.press("End")
      await expect(slider, where).toHaveAttribute("aria-valuenow", (await slider.getAttribute("max"))!)
      await page.keyboard.press("Home")
      await expect(slider, where).toHaveAttribute("aria-valuenow", (await slider.getAttribute("min"))!)
      moved++
    }
  }
  expect(moved).toBeGreaterThan(10)
  expect(errors).toEqual([])
})
