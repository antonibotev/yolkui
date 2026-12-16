import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Toggle's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/toggle/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, with every enabled toggle switched, and with the disabled one's tooltip open · ${theme}`, async ({ page, isMobile }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const toggle of await page.locator('[data-slot=toggle]:not([aria-disabled="true"])').all()) await toggle.click()
    expect(await axe(page)).toEqual([])
    test.skip(isMobile, "tooltips open on hover and focus")
    await variant(page, "disabled").getByRole("button").hover()
    const tip = page.getByRole("tooltip")
    await expect(tip).toBeVisible()
    // axe reads contrast through the fade, so wait for it to end.
    await expect.poll(() => tip.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of toggles off and on, item toggles and a disabled one", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - button "Bold" [pressed]
      - button "Pin to top"
  `)
  await expect(variant(page, "item state")).toMatchAriaSnapshot(`
    - region "item state":
      - button "Bookmark" [pressed]
      - button "Star" [pressed]
      - button "Pin" [pressed]
  `)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - button "Lock layer" [disabled]
  `)
})
