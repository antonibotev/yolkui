import { expect, test } from "@playwright/test"
import { pressMenuKey } from "./helpers"

// Every variant on one page (app/fixtures/context-menu/kitchen-sink): each area opens its
// menu with the Menu key on its first item, every submenu in it opens too, Escape closes
// them and focus goes back; a disabled area opens nothing; and nothing writes to the console.

test("every variant opens its menu and submenus from the keyboard and closes them, with no console errors", async ({ page, isMobile }) => {
  test.skip(isMobile, "the Menu key")
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/context-menu/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(6)
  let opened = 0
  let submenus = 0
  for (const variant of await variants.all()) {
    const name = (await variant.getAttribute("data-variant"))!
    // The area, or in the list the first row's button (the row itself is not focusable).
    const target = variant.locator('[data-slot=context-menu-trigger][tabindex="0"], [data-slot=context-menu-trigger] button').first()
    await target.scrollIntoViewIfNeeded()
    await target.focus()
    await pressMenuKey(page)
    if (name === "disabled") {
      await expect(page.getByRole("menu"), name).toHaveCount(0)
      continue
    }
    const menu = page.getByRole("menu").first()
    await expect(menu, name).toBeVisible()
    await expect(menu.locator('[role^="menuitem"]').first(), name).toBeFocused()
    for (const row of await menu.locator('[role="menuitem"][aria-haspopup="menu"]:not([aria-disabled="true"])').all()) {
      await row.focus()
      await page.keyboard.press("ArrowRight")
      await expect(page.getByRole("menu"), `${name} › ${await row.innerText()}`).toHaveCount(2)
      await page.keyboard.press("Escape")
      await expect(page.getByRole("menu")).toHaveCount(1)
      submenus++
    }
    await page.keyboard.press("Escape")
    await expect(page.getByRole("menu"), name).toHaveCount(0)
    await expect(target, name).toBeFocused()
    opened++
  }
  expect(opened).toBe(5)
  expect(submenus).toBe(1)
  expect(errors).toEqual([])
})
