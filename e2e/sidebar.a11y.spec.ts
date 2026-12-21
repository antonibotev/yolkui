import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Sidebar's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/sidebar/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

// skip-link is off: the examples' links point at anchors (#inbox, #home) that no page
// of a fixture has, and axe takes the first of them for skip links with no target.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one", "skip-link"])
    .analyze()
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
      - button "Toggle Sidebar"
      - navigation "Breadcrumb":
        - list:
          - listitem:
            - link "Platform":
              - /url: "#platform"
          - listitem:
            - link "Dashboard" [disabled]
  `)
  await expect(variant(page, "submenu")).toMatchAriaSnapshot(`
    - region "submenu":
      - button "Toggle Sidebar"
      - heading "Installation" [level=3]
  `)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - button "Toggle Sidebar"
      - heading "Home" [level=3]
  `)
})
