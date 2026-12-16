import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/button-group/kitchen-sink): every group has a
// name, every button in it takes a click, and nothing writes to the console.

test("every group is named and every button in it takes a click, with no console errors", async ({ page }) => {
  const errors: string[] = []
  const warnings: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
    if (message.type() === "warning" && message.text().includes("YolkUI")) warnings.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/button-group/kitchen-sink")

  expect(await page.locator("section[data-variant]").count()).toBe(10)
  for (const group of await page.locator("[data-slot=button-group]").all()) {
    expect(((await group.getAttribute("aria-label")) ?? (await group.getAttribute("aria-labelledby")) ?? "").trim()).not.toBe("")
  }
  let clicked = 0
  for (const button of await page.locator("[data-slot=button-group] button").all()) {
    await button.click({ force: (await button.getAttribute("aria-disabled")) === "true" })
    clicked++
  }
  expect(clicked).toBeGreaterThan(30)
  expect(warnings).toEqual([])
  expect(errors).toEqual([])
})
