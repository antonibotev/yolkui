import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/hover-card/kitchen-sink): the pointer over
// each link shows its card, moving away hides it, and nothing writes to the console.

test("every link shows its card under the pointer and hides it after, with no console errors", async ({ page, isMobile }) => {
  test.skip(isMobile, "no hover on a phone")
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/hover-card/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(5)
  const card = page.locator("[data-slot=hover-card-content]")
  let shown = 0
  for (const variant of await variants.all()) {
    const variantName = await variant.getAttribute("data-variant")
    for (const link of await variant.getByRole("link").all()) {
      const name = `${variantName} › ${await link.innerText()}`
      await link.scrollIntoViewIfNeeded()
      await link.hover()
      await expect(card, name).toBeVisible()
      await page.mouse.move(2, 2)
      await expect(card, name).toHaveCount(0)
      shown++
    }
  }
  expect(shown).toBeGreaterThanOrEqual(8)
  expect(errors).toEqual([])
})
