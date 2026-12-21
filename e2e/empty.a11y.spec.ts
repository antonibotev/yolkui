import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Empty's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/empty/kitchen-sink"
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
      - heading "No projects yet" [level=3]
      - text: You have not created a project. Start with a new one or bring one in from a file.
      - button "Create project"
      - button "Import project"
      - link "Learn more":
        - /url: "#"
  `)
  await expect(variant(page, "loading")).toMatchAriaSnapshot(`
    - region "loading":
      - status: Processing your request Please wait. Do not refresh the page.
      - button "Cancel"
  `)
  await expect(variant(page, "avatar")).toMatchAriaSnapshot(`
    - region "avatar":
      - img "Ada Lovelace"
      - heading "Ada is offline" [level=3]
      - text: She was last here two hours ago. Leave a message and she gets it when she is back.
      - button "Leave a message"
  `)
})
