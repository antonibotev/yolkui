import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/card/kitchen-sink): every card shows its
// title, no card takes focus or a role of its own, and nothing writes to the console.

test("every card shows its title, none takes focus or a role, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/card/kitchen-sink")

  expect(await page.locator("section[data-variant]").count()).toBe(8)
  const cards = await page.locator("[data-slot=card]").all()
  expect(cards.length).toBe(9)
  for (const card of cards) {
    await expect(card.locator("[data-slot=card-title]")).toBeVisible()
    expect(await card.getAttribute("role")).toBeNull()
    expect(await card.getAttribute("tabindex")).toBeNull()
  }
  expect(errors).toEqual([])
})
