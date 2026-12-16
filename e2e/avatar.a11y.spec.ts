import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Avatar's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/avatar/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations once the photos have loaded or failed · ${theme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
    await page.goto(sink)
    await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForLoadState("networkidle")
    const { violations } = await new AxeBuilder({ page }).disableRules(["region", "landmark-one-main", "page-has-heading-one"]).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([])
  })
}

test("the tree of avatars with a status, a group with its count, and a list that hides them", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "status")).toMatchAriaSnapshot(`
    - region "status":
      - img "Ada Lovelace (Online)"
      - img "Grace Hopper (Away)": GH
      - img "Margaret Hamilton (Busy)"
      - img "Mary Shelley (Offline)": MS
      - img "Alan Kay (Verified)"
  `)
  await expect(variant(page, "group")).toMatchAriaSnapshot(`
    - region "group":
      - group "Shared with 7 people (sm)":
        - img "Ada Lovelace"
        - img "Grace Hopper": GH
        - img "Margaret Hamilton"
        - img "Alan Kay"
        - text: 3 more people
      - group "Shared with 7 people (default)":
        - img "Ada Lovelace"
        - img "Grace Hopper": GH
        - img "Margaret Hamilton"
        - img "Alan Kay"
        - text: 3 more people
      - group "Shared with 7 people (lg)":
        - img "Ada Lovelace"
        - img "Grace Hopper": GH
        - img "Margaret Hamilton"
        - img "Alan Kay"
        - text: 3 more people
  `)
  await expect(variant(page, "list")).toMatchAriaSnapshot(`
    - region "list":
      - list:
        - listitem:
          - paragraph: Ada Lovelace
          - paragraph: ada@yolkui.com · online
          - text: Owner
        - listitem:
          - paragraph: Grace Hopper
          - paragraph: grace@yolkui.com · away
          - text: Editor
        - listitem:
          - paragraph: Margaret Hamilton
          - paragraph: margaret@yolkui.com
          - text: Viewer
  `)
})
