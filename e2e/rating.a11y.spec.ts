import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Rating's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/rating/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).disableRules(["region", "landmark-one-main", "page-has-heading-one"]).analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations · ${theme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
    await page.goto(sink)
    await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
    await expect(page.locator("section[data-variant]").first()).toBeVisible()
    expect(await axe(page)).toEqual([])
  })
}

test("the tree a screen reader gets", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - radiogroup "Your rating":
        - radio "1 star"
        - radio "2 stars"
        - radio "3 stars"
        - radio "4 stars" [checked]
        - radio "5 stars"
      - text: 4 out of 5
  `)
  await expect(variant(page, "half")).toMatchAriaSnapshot(`
    - region "half":
      - radiogroup "Film rating":
        - radio "0.5 stars"
        - radio "1 star"
        - radio "1.5 stars"
        - radio "2 stars"
        - radio "2.5 stars" [checked]
        - radio "3 stars"
        - radio "3.5 stars"
        - radio "4 stars"
        - radio "4.5 stars"
        - radio "5 stars"
  `)
  await expect(variant(page, "read only")).toMatchAriaSnapshot(`
    - region "read only":
      - img "Rated 4.2 out of 5"
      - text: /4\\.2 from \\d+ reviews/
  `)
})
