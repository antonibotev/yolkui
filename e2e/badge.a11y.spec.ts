import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Badge's accessibility in a real browser: axe in both themes, at rest and with a link
// badge under the pointer (real colours, so every tone's contrast is checked), and an
// ARIA snapshot of the tree a screen reader gets. The page-structure rules are off: a
// fixture is not a page.

const sink = "/fixtures/badge/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).disableRules(["region", "landmark-one-main", "page-has-heading-one"]).analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations at rest and with a link badge under the pointer · ${theme}`, async ({ page, isMobile }) => {
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
    await page.goto(sink)
    await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
    expect(await axe(page)).toEqual([])
    test.skip(isMobile, "no hover on touch")
    await variant(page, "link").getByRole("link", { name: "Released" }).hover()
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of badges as words, links and buttons", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "sizes")).toMatchAriaSnapshot(`
    - region "sizes": /Paid Paid Paid Paid Paid 3 \\d+ \\d+\\+ 2/
  `)
  await expect(variant(page, "link")).toMatchAriaSnapshot(`
    - region "link":
      - link "Design":
        - /url: "#design"
      - link "Engineering":
        - /url: "#engineering"
      - link "Released":
        - /url: "#released"
  `)
  await expect(variant(page, "as a button")).toMatchAriaSnapshot(`
    - region "as a button":
      - 'button "Filter: open"'
      - 'button "Filter: closed" [disabled]'
  `)
})
