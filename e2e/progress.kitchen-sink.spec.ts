import { expect, test } from "@playwright/test"

// Every variant on one page (app/fixtures/progress/kitchen-sink): every bar is a named
// progressbar with a value or none (indeterminate), and nothing writes to the console.

test("every bar is named and shows its value or slides, with no console errors", async ({ page }) => {
  const errors: string[] = []
  const warnings: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
    if (message.type() === "warning" && message.text().includes("YolkUI")) warnings.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/fixtures/progress/kitchen-sink")

  expect(await page.locator("section[data-variant]").count()).toBe(9)
  const bars = await page.getByRole("progressbar").all()
  expect(bars.length).toBeGreaterThan(14)
  for (const bar of bars) {
    await expect(bar).toBeVisible()
    expect(await bar.evaluate((el) => (el as HTMLElement).getAttribute("aria-labelledby") || el.getAttribute("aria-label"))).toBeTruthy()
    const indeterminate = (await bar.getAttribute("data-indeterminate")) !== null
    if (indeterminate) expect(await bar.getAttribute("aria-valuenow")).toBeNull()
    else expect(Number(await bar.getAttribute("aria-valuenow"))).toBeGreaterThanOrEqual(0)
  }
  expect(errors).toEqual([])
  expect(warnings).toEqual([])
})
