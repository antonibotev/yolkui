import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/toolbar/kitchen-sink): each toggle switches on a
// click and back, a disabled one never does, the menu opens and closes, and nothing
// writes to the console.

test("every toggle switches and back, a disabled one stays, the menu opens and closes, with no console errors", async ({ page }) => {
  // Dozens of clicks: the slower engines on a CI runner need more than 30 seconds.
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/toolbar/kitchen-sink")

  expect(await page.locator("section[data-variant]").count()).toBe(12)
  expect(await page.getByRole("toolbar").count()).toBe(16)
  let switched = 0
  for (const item of await page.locator("[role=toolbar] [aria-pressed]").all()) {
    const name = (await item.getAttribute("aria-label")) ?? (await item.innerText())
    const was = (await item.getAttribute("aria-pressed"))!
    const disabled = (await item.getAttribute("aria-disabled")) === "true"
    await item.click({ force: disabled })
    if (disabled) {
      await expect(item, name).toHaveAttribute("aria-pressed", was)
      continue
    }
    await expect(item, name).not.toHaveAttribute("aria-pressed", was)
    await item.click()
    await expect(item, name).toHaveAttribute("aria-pressed", was)
    switched++
  }
  expect(switched).toBeGreaterThan(30)

  const more = page.getByRole("button", { name: "More formatting" })
  await more.click()
  await expect(page.getByRole("menu")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("menu")).toBeHidden()
  await expect(more).toBeFocused()
  expect(errors).toEqual([])
})
