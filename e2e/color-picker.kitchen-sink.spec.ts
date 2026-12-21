import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/color-picker/kitchen-sink): each one draws its
// Color Picker, and nothing writes to the console.

test("every variant draws, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/color-picker/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(7)
  for (const variant of await variants.all()) {
    const name = (await variant.getAttribute("data-variant"))!
    await variant.scrollIntoViewIfNeeded()
    // The picker of the Popover example is in the page only while its popover is open.
    if (name === "popover") {
      await variant.locator("button").first().click()
      await expect(page.locator("[data-slot=popover-content] [data-slot=color-picker]")).toBeVisible()
    }
    const parts = name === "popover" ? page.locator("[data-slot=popover-content] [data-slot=color-picker]") : variant.locator("[data-slot=color-picker]:visible")
    expect(await parts.count(), name).toBeGreaterThan(0)
    const box = await parts.first().boundingBox()
    expect(box, name).not.toBeNull()
    expect(box!.width * box!.height, name).toBeGreaterThan(0)
  }
  expect(errors).toEqual([])
})
