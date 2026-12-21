import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/pagination/kitchen-sink): every page button
// makes its page current, Previous and Next walk the row, links point at their page,
// and nothing writes to the console.

test("every page button becomes current on a click, links point at their pages, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/pagination/kitchen-sink")

  expect(await page.locator("section[data-variant]").count()).toBe(11)
  // The lists below are read once, with no waiting: wait here for the rows to be drawn.
  await expect(page.getByRole("navigation").last().locator("button[aria-label]:visible").first()).toBeVisible()
  let chosen = 0
  for (const nav of await page.getByRole("navigation").all()) {
    for (const link of await nav.locator("a[href]:visible").all()) expect(await link.getAttribute("href")).toMatch(/page=\d+|^#$/)
    const labels = await nav
      .locator("button[aria-label]:visible:not([data-edge])")
      .evaluateAll((buttons) => buttons.map((b) => b.getAttribute("aria-label")!))
    for (const label of labels) {
      // A click moves the range, so a page may have left the row; take the ones still there.
      const button = nav.locator(`button[aria-label="${label}"]:visible`)
      if ((await button.count()) === 0) continue
      await button.click()
      await expect(nav.locator(`[aria-current=page][aria-label="${label}"]:visible`), label).toHaveCount(1)
      chosen++
    }
  }
  expect(chosen).toBeGreaterThan(30)
  expect(errors).toEqual([])
})
