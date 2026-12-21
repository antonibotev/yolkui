import { expect, test } from "@playwright/test"
import { hydrated } from "./helpers"

// Every variant on one page (app/fixtures/command/kitchen-sink): each list takes
// focus, moves its lit command with the arrow keys, narrows and says so when
// nothing is left; each palette opens and closes with focus back on its button; and
// nothing writes to the console.

test("every variant searches, each palette opens and closes, with no console errors", async ({ page, isMobile }) => {
  test.skip(isMobile, "Escape and keyboard focus")
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/command/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(9)
  await hydrated(page.getByRole("combobox").first())
  let searched = 0
  let opened = 0
  for (const variant of await variants.all()) {
    const name = (await variant.getAttribute("data-variant"))!
    const opener = variant.getByRole("button", { name: /^Open/ })
    // Counted now: with a palette open the page behind is hidden from roles.
    const palette = (await opener.count()) > 0
    let scope = variant
    if (palette) {
      await opener.click()
      scope = page.getByRole("dialog")
      await expect(scope, name).toBeVisible()
      await expect(scope.getByRole("combobox"), name).toBeFocused()
      opened++
    }
    const field = scope.getByRole("combobox")
    await field.scrollIntoViewIfNeeded()
    await field.focus()
    await field.fill("")
    const lit = scope.locator("[data-slot=command-item][data-highlighted]")
    await expect(lit, name).toHaveCount(1)
    const first = await lit.textContent()
    await page.keyboard.press("ArrowDown")
    await expect(lit, name).not.toHaveText(first!)
    await expect(field, name).toBeFocused()
    await field.fill("qqq")
    if (name === "no filter") await expect(scope.getByRole("option"), name).toHaveCount(3)
    else await expect(scope.locator("[data-slot=command-empty]"), name).toBeVisible()
    await field.fill("")
    searched++
    if (palette) {
      await page.keyboard.press("Escape")
      await expect(page.getByRole("dialog"), name).toBeHidden()
      await expect(opener, name).toBeFocused()
    }
  }
  expect(searched).toBe(9)
  expect(opened).toBe(2)
  expect(errors).toEqual([])
})
