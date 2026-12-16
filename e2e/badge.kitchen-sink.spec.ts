import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/badge/kitchen-sink): every badge shows its
// words, only the link and button badges take focus, and nothing writes to the console.

test("every badge shows its words, only link and button badges take focus, with no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/badge/kitchen-sink")

  expect(await page.locator("section[data-variant]").count()).toBe(7)
  const badges = await page.locator("[data-slot=badge]").all()
  expect(badges.length).toBeGreaterThan(40)
  let focusable = 0
  for (const badge of badges) {
    await expect(badge).toBeVisible()
    expect((await badge.innerText()).trim()).not.toBe("")
    const tag = await badge.evaluate((el) => el.tagName)
    if (tag === "A" || tag === "BUTTON") focusable++
    else expect(await badge.getAttribute("tabindex")).toBeNull()
  }
  expect(focusable).toBe(5)
  expect(errors).toEqual([])
})
