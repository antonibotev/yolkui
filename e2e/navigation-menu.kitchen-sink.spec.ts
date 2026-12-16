import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/navigation-menu/kitchen-sink): each trigger
// opens its panel from the keyboard and Escape closes it, focus back on the trigger;
// every second level opens too; a disabled trigger opens nothing; the phone's menu
// button opens its dialog; and nothing writes to the console.

test("every variant opens each panel and second level from the keyboard and closes it, with no console errors", async ({ page, isMobile }) => {
  test.skip(isMobile, "the desktop row")
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/navigation-menu/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(13)
  const popup = page.locator("[data-slot=navigation-menu-popup]")
  let opened = 0
  let secondLevels = 0
  for (const variant of await variants.all()) {
    const name = (await variant.getAttribute("data-variant"))!
    for (const trigger of await variant.locator("[data-slot=navigation-menu-trigger]:visible").all()) {
      const label = `${name} › ${await trigger.innerText()}`
      await trigger.scrollIntoViewIfNeeded()
      await trigger.focus()
      await page.keyboard.press("Enter")
      if ((await trigger.getAttribute("aria-disabled")) === "true") {
        await expect(trigger, label).toHaveAttribute("aria-expanded", "false")
        await expect(popup, label).toHaveCount(0)
        continue
      }
      await expect(trigger, label).toHaveAttribute("aria-expanded", "true")
      await expect(popup.first(), label).toBeVisible()
      // A second level's rows, each opened with Enter; an inline one swaps the links.
      for (const row of await popup.first().locator("[data-slot=navigation-menu-trigger]").all()) {
        await row.focus()
        await page.keyboard.press("Enter")
        await expect(row, `${label} › ${await row.innerText()}`).toHaveAttribute("aria-expanded", "true")
        secondLevels++
      }
      await trigger.focus()
      await page.keyboard.press("Escape")
      await expect(popup, label).toHaveCount(0)
      await expect(trigger, label).toBeFocused()
      opened++
    }
  }
  // The menu button shows below md, where the row is hidden.
  await page.setViewportSize({ width: 375, height: 700 })
  const phone = page.locator('[data-variant="phone"]')
  await phone.getByRole("button", { name: "Open menu" }).click()
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)

  expect(opened).toBeGreaterThanOrEqual(13)
  expect(secondLevels).toBeGreaterThanOrEqual(4)
  expect(errors).toEqual([])
})
