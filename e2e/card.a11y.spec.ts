import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Card's accessibility in a real browser: axe in both themes (real colours, so the
// muted description is checked on the card), and an ARIA snapshot of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/card/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations · ${theme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
    await page.goto(sink)
    await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
    const { violations } = await new AxeBuilder({ page }).disableRules(["region", "landmark-one-main", "page-has-heading-one", "heading-order"]).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([])
  })
}

test("the tree of a card: a heading, its text and its buttons, no container role", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "footer")).toMatchAriaSnapshot(`
    - region "footer":
      - heading "Archive project" [level=3]
      - text: It leaves your list. You can restore it at any time.
      - button "Cancel"
      - button "Archive"
  `)
  await expect(variant(page, "small")).toMatchAriaSnapshot(`
    - region "small":
      - heading "Storage" [level=3]
      - text: Resets on 1 December Healthy
      - paragraph: /\\d+\\.\\d+ GB of \\d+ GB/
      - meter "Storage used"
  `)
})
