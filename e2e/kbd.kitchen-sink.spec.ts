import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/kbd/kitchen-sink): each one draws its
// Kbd, and nothing writes to the console.

test("every variant draws, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/kbd/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(7)
  for (const variant of await variants.all()) {
    const name = (await variant.getAttribute("data-variant"))!
    await variant.scrollIntoViewIfNeeded()
    // A key in a Tooltip is in the page only while the tooltip shows.
    if (name === "tooltip") {
      await variant.getByRole("button").first().focus()
      await expect(page.getByRole("tooltip")).toBeVisible()
    }
    const parts = name === "tooltip" ? page.getByRole("tooltip").locator("[data-slot=kbd]") : variant.locator("[data-slot=kbd]")
    expect(await parts.count(), name).toBeGreaterThan(0)
    const box = await parts.first().boundingBox()
    expect(box, name).not.toBeNull()
    expect(box!.width * box!.height, name).toBeGreaterThan(0)
  }
  expect(errors).toEqual([])
})
