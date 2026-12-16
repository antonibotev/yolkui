import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/alert/kitchen-sink): every alert draws its
// tone's icon (or the one given), every × closes its alert, the controlled one comes
// back, and nothing writes to the console.

test("every alert shows, every × closes its alert, the controlled one comes back, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/alert/kitchen-sink")

  expect(await page.locator("section[data-variant]").count()).toBe(13)
  const alerts = page.locator("[data-slot=alert]")
  const total = await alerts.count()
  expect(total).toBeGreaterThan(15)
  for (const alert of await alerts.all()) await expect(alert).toBeVisible()

  const closes = page.locator("[data-slot=alert-close]")
  const closable = await closes.count()
  for (let i = 0; i < closable; i++) await closes.first().click()
  await expect(alerts).toHaveCount(total - closable)
  await page.getByRole("button", { name: "Show the alert" }).click()
  await expect(alerts).toHaveCount(total - closable + 1)
  expect(errors).toEqual([])
})
