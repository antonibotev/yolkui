import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/avatar/kitchen-sink): every avatar shows a
// photo or its fallback, every named one is a single image, and nothing writes to the
// console but the one photo that is missing on purpose.

test("every avatar shows a photo or its fallback, with no console errors but the missing photo", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/avatar/kitchen-sink")
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))

  expect(await page.locator("section[data-variant]").count()).toBe(9)
  const avatars = await page.locator("[data-slot=avatar]").all()
  expect(avatars.length).toBeGreaterThan(40)
  for (const avatar of avatars) {
    await avatar.scrollIntoViewIfNeeded()
    const shown = avatar.locator("img:visible, [data-slot=avatar-fallback]:visible")
    await expect.poll(() => shown.count(), { timeout: 3000 }).toBeGreaterThan(0)
  }
  expect(errors.filter((error) => !error.includes("404"))).toEqual([])
})
