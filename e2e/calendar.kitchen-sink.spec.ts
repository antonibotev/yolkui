import { expect, test } from "@playwright/test"
import { calendarsReady } from "./helpers"

// Every variant on one page (app/fixtures/calendar/kitchen-sink): every calendar draws
// its month, every enabled day of the multiple one can be picked, the date picker opens
// and closes on a pick, and nothing writes to the console.

test("every calendar draws its month, days pick, the date picker opens and closes, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/calendar/kitchen-sink")
  await calendarsReady(page)

  expect(await page.locator("section[data-variant]").count()).toBe(12)
  for (const calendar of await page.locator("[data-slot=calendar]").all()) await expect(calendar.getByRole("grid").first()).toBeVisible()

  const multiple = page.locator('section[data-variant="multiple"]')
  const days = await multiple.locator("tbody button").all()
  for (const day of days) await day.click()
  await expect(multiple.locator("[aria-selected=true]")).toHaveCount(days.length)

  const picker = page.locator('section[data-variant="date picker"]')
  await picker.getByRole("button").first().click()
  const dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  await dialog.locator("tbody button:not([disabled])").last().click()
  await expect(dialog).toBeHidden()
  expect(errors).toEqual([])
})
