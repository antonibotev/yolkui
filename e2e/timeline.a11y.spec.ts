import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Timeline's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/timeline/kitchen-sink"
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
  await expect(variant(page, "status")).toMatchAriaSnapshot(`
    - region "status":
      - list "Order status":
        - listitem:
          - text: Order placed
          - time: Monday
        - listitem:
          - text: Packed
          - time: Tuesday
        - listitem:
          - text: Shipped, on its way
          - time: Today
        - listitem:
          - text: Delivered
          - time: Expected Friday
  `)
  await expect(variant(page, "horizontal")).toMatchAriaSnapshot(`
    - region "horizontal":
      - list "Roadmap":
        - listitem:
          - text: Research
          - time: January
        - listitem:
          - text: Design
          - time: February
        - listitem:
          - text: Build, in progress
          - time: March
        - listitem:
          - text: Launch
          - time: April
  `)
})
