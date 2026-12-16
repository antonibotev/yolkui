import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/toast/kitchen-sink): each button shows its
// toast, each toast closes from its ×, nothing is left over, and nothing writes to
// the console.

test("every variant shows its toasts and each closes from its ×, with no console errors", async ({ page }) => {
  test.slow()
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/toast/kitchen-sink")

  const variants = page.locator("section[data-variant]")
  expect(await variants.count()).toBe(11)
  const toasts = page.locator("[data-slot=toast]:not([data-limited])")
  let shown = 0
  for (const variant of await variants.all()) {
    const name = (await variant.getAttribute("data-variant"))!
    const buttons = name === "over a dialog" ? [] : await variant.getByRole("button").all()
    for (const button of buttons) {
      const label = `${name} › ${await button.innerText()}`
      await button.click()
      await expect(toasts.first(), label).toBeVisible()
      if (name === "promise") await expect(page.getByRole("dialog", { name: "Invite sent" }), label).toBeVisible({ timeout: 5000 })
      // The × shows on a toast under the pointer or with focus.
      while ((await toasts.count()) > 0) {
        const id = (await toasts.first().getAttribute("aria-labelledby"))!
        const item = page.locator(`[data-slot=toast][aria-labelledby="${id}"]`)
        await item.hover()
        await item.locator("[data-slot=toast-close]").click()
        await expect(item, label).not.toBeAttached()
      }
      shown++
    }
  }
  await page.locator('[data-variant="over a dialog"]').getByRole("button", { name: "Open a dialog" }).click()
  await page.getByRole("dialog", { name: "Share" }).getByRole("button", { name: "Copy link" }).click()
  await expect(page.getByRole("dialog", { name: "Link copied" })).toBeVisible()

  expect(shown).toBe(14)
  expect(errors).toEqual([])
})
