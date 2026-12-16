import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/tabs/kitchen-sink): a click on each tab opens
// it and shows one panel, a disabled tab never opens, and nothing writes to the console.

test("every tab opens on a click with its panel, a disabled one never does, with no console errors", async ({ page }) => {
  // Dozens of clicks: the slower engines on a CI runner need more than 30 seconds.
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/tabs/kitchen-sink")

  expect(await page.locator("section[data-variant]").count()).toBe(11)
  let opened = 0
  for (const list of await page.getByRole("tablist").all()) {
    for (const tab of await list.getByRole("tab").all()) {
      const name = await tab.innerText()
      const disabled = (await tab.getAttribute("aria-disabled")) === "true"
      const was = await tab.getAttribute("aria-selected")
      await tab.click({ force: disabled })
      if (disabled) {
        await expect(tab, name).toHaveAttribute("aria-selected", was!)
        continue
      }
      await expect(tab, name).toHaveAttribute("aria-selected", "true")
      const panel = await tab.getAttribute("aria-controls")
      if (panel) await expect(page.locator(`[id="${panel}"]`), name).toBeVisible()
      opened++
    }
    await expect(list.locator("[aria-selected=true]")).toHaveCount(1)
  }
  expect(opened).toBeGreaterThan(40)
  expect(errors).toEqual([])
})
