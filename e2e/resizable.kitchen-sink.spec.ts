import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/resizable/kitchen-sink): each one draws its
// Resizable, and nothing writes to the console.

test("every variant draws, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/resizable/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(8)
  for (const variant of await variants.all()) {
    const name = (await variant.getAttribute("data-variant"))!
    await variant.scrollIntoViewIfNeeded()
    const parts = variant.locator("[data-slot=resizable-panel-group]:visible")
    expect(await parts.count(), name).toBeGreaterThan(0)
    const box = await parts.first().boundingBox()
    expect(box, name).not.toBeNull()
    expect(box!.width * box!.height, name).toBeGreaterThan(0)
  }
  expect(errors).toEqual([])
})
