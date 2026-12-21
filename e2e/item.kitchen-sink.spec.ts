import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/item/kitchen-sink): each one draws its
// Item, and nothing writes to the console.

test("every variant draws, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/item/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(11)
  for (const variant of await variants.all()) {
    const name = (await variant.getAttribute("data-variant"))!
    await variant.scrollIntoViewIfNeeded()
    // The rows of the dropdown example are in the page only while its menu is open.
    if (name === "dropdown") {
      await variant.getByRole("button").first().click()
      await expect(page.getByRole("menu")).toBeVisible()
    }
    const parts = name === "dropdown" ? page.getByRole("menu").locator("[data-slot=item]") : variant.locator("[data-slot=item]")
    expect(await parts.count(), name).toBeGreaterThan(0)
    const box = await parts.first().boundingBox()
    expect(box, name).not.toBeNull()
    expect(box!.width * box!.height, name).toBeGreaterThan(0)
    if (name === "dropdown") {
      await page.keyboard.press("Escape")
      await expect(page.getByRole("menu")).toHaveCount(0)
    }
  }
  expect(errors).toEqual([])
})
