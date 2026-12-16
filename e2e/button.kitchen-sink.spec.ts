import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/button/kitchen-sink): each button takes a
// click without a console error, a disabled or loading one stays focusable, and no
// button leaves the page.

test("every button takes a click, a disabled or loading one stays put, with no console errors", async ({ page }) => {
  // Dozens of clicks: the slower engines on a CI runner need more than 30 seconds.
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/button/kitchen-sink")

  expect(await page.locator("section[data-variant]").count()).toBe(8)
  let clicked = 0
  for (const button of await page.locator("section[data-variant] button").all()) {
    const inactive = (await button.getAttribute("aria-disabled")) === "true"
    await button.click({ force: inactive })
    if (inactive) expect(await button.getAttribute("tabindex")).not.toBe("-1")
    clicked++
  }
  expect(clicked).toBeGreaterThan(100)
  expect(page.url()).toContain("/fixtures/button/kitchen-sink")
  expect(errors).toEqual([])
})
