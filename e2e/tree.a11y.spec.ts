import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Tree's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/tree/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

// label-content-name-mismatch is off: an open branch is named by its own row ("app"), and
// axe takes the rows of the items inside it for its visible text too ("app layout.tsx…").
// The name is the text a person sees on that row, which is what the rule is there for.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one", "label-content-name-mismatch"])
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
      - tree "Project files":
        - treeitem "app" [expanded] [level=1]:
          - text: ""
          - group:
            - treeitem "layout.tsx" [level=2]
            - treeitem "page.tsx" [level=2] [selected]
        - treeitem "components" [level=1]
        - treeitem "README.md" [level=1]
  `)
  await expect(variant(page, "links")).toMatchAriaSnapshot(`
    - region "links":
      - tree "Documentation":
        - treeitem "Introduction" [level=1]:
          - link "Introduction":
            - /url: "#introduction"
        - treeitem "Components" [expanded] [level=1]:
          - text: ""
          - group:
            - treeitem "Button" [level=2]:
              - link "Button":
                - /url: "#button"
            - treeitem "Dialog" [level=2]:
              - link "Dialog":
                - /url: "#dialog"
            - treeitem "Tree" [level=2]:
              - link "Tree":
                - /url: "#tree"
  `)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - tree "Plans":
        - treeitem "Personal" [level=1]
        - treeitem "Team" [expanded] [level=1]:
          - text: ""
          - group:
            - treeitem "Members" [level=2]
            - treeitem "Audit log Enterprise" [disabled] [level=2]
        - treeitem "Enterprise" [disabled] [level=1]
  `)
})
