import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/menubar/kitchen-sink): each name in each bar
// opens its menu, every submenu in it opens too, Escape closes them and focus goes back
// to the name; a disabled name opens nothing; and nothing writes to the console.

test("every menu of every bar opens with its submenus and closes, with no console errors", async ({ page, isMobile }) => {
  test.skip(isMobile, "Escape and keyboard focus")
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/menubar/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(10)
  let opened = 0
  let shut = 0
  let submenus = 0
  for (const variant of await variants.all()) {
    const variantName = await variant.getAttribute("data-variant")
    for (const trigger of await variant.locator("[role=menubar] [data-menubar-trigger]").all()) {
      const name = `${variantName} › ${await trigger.innerText()}`
      await trigger.scrollIntoViewIfNeeded()
      if ((await trigger.getAttribute("aria-disabled")) === "true") {
        // Playwright waits for an aria-disabled element to be enabled; a person can still click it.
        await trigger.click({ force: true })
        await expect(page.getByRole("menu"), name).toHaveCount(0)
        shut++
        continue
      }
      await trigger.click()
      const menu = page.getByRole("menu").first()
      await expect(menu, name).toBeVisible()
      await expect(trigger, name).toHaveAttribute("aria-expanded", "true")
      for (const row of await menu.locator('[role="menuitem"][aria-haspopup="menu"]:not([aria-disabled="true"])').all()) {
        await row.focus()
        await page.keyboard.press((await menu.evaluate((el) => getComputedStyle(el).direction)) === "rtl" ? "ArrowLeft" : "ArrowRight")
        await expect(page.getByRole("menu"), `${name} › ${await row.innerText()}`).toHaveCount(2)
        await page.keyboard.press("Escape")
        await expect(page.getByRole("menu")).toHaveCount(1)
        submenus++
      }
      await page.keyboard.press("Escape")
      await expect(page.getByRole("menu"), name).toHaveCount(0)
      await expect(trigger, name).toBeFocused()
      opened++
    }
  }
  expect(opened).toBe(27)
  expect(shut).toBe(4)
  expect(submenus).toBe(4)
  expect(errors).toEqual([])
})
