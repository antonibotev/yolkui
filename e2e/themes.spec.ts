import { expect, test } from "@playwright/test"

// The tool writes a theme into a copy of the component. The trial theme and the default's own
// Button sit on one page: the look differs, the behaviour does not.
test.beforeEach(async ({ page }) => {
  await page.goto("/fixtures/themes/trial")
})

test("the trial Button takes the theme's shape and the default's keeps its own", async ({ page }) => {
  const trial = page.getByRole("region", { name: "trial" }).getByRole("button", { name: "default" })
  const standard = page.getByRole("region", { name: "default" }).getByRole("button", { name: "default" })
  await expect(trial).toHaveCSS("height", "44px")
  await expect(trial).toHaveCSS("border-radius", "0px")
  await expect(trial).toHaveCSS("text-transform", "uppercase")
  await expect(standard).toHaveCSS("height", "36px")
  await expect(standard).toHaveCSS("border-radius", "8px")
})

test("focus, disabled and a person's own class work as in the default", async ({ page, isMobile }) => {
  for (const name of ["trial", "default"]) {
    const region = page.getByRole("region", { name })
    const first = region.getByRole("button", { name: "default" })
    await region.getByRole("button", { name: "own class" }).focus()
    await first.focus()
    await page.keyboard.press("Shift")
    await expect(first).toHaveCSS("outline-style", "solid")
    await expect(first).toHaveCSS("outline-width", "2px")
    await expect(region.getByRole("button", { name: "disabled" })).toHaveCSS("opacity", "0.6")

    // The class replaces the fill at rest, and the component's hover still wins over it.
    const own = region.getByRole("button", { name: "own class" })
    const fill = () => own.evaluate((node) => getComputedStyle(node).backgroundColor)
    const rest = await fill()
    expect(rest).not.toBe(await first.evaluate((node) => getComputedStyle(node).backgroundColor))
    if (isMobile) continue
    await own.hover()
    await expect.poll(fill).not.toBe(rest)
  }
})
