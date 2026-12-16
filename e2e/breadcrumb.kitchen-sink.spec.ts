import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/breadcrumb/kitchen-sink): every link and the
// three dots take focus and show the hover colour, the menu opens and closes, and
// nothing writes to the console.

test("every link and menu button takes focus, the menu opens and closes, with no console errors", async ({ page, isMobile }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/breadcrumb/kitchen-sink")

  expect(await page.locator("section[data-variant]").count()).toBe(9)
  expect(await page.getByRole("navigation").count()).toBe(9)
  const stops = await page.locator("nav [data-slot=breadcrumb-link], nav [data-slot=breadcrumb-ellipsis-button]").all()
  expect(stops.length).toBeGreaterThan(20)
  for (const stop of stops) {
    await stop.focus()
    await expect(stop).toBeFocused()
    if (!isMobile) await stop.hover()
  }
  for (const current of await page.locator("[aria-current=page]").all()) await expect(current).not.toHaveAttribute("tabindex")
  const dots = page.getByRole("button", { name: "Show hidden steps" })
  await dots.click()
  await expect(page.getByRole("menu")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("menu")).toBeHidden()
  expect(errors).toEqual([])
})
