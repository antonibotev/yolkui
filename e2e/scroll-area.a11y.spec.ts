import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Scroll Area's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/scroll-area/kitchen-sink"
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
      - region "Versions":
        - heading "Versions" [level=3]
        - text: /v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.\\d+ v1\\.2\\.0-beta\\.9 v1\\.2\\.0-beta\\.8 v1\\.2\\.0-beta\\.7 v1\\.2\\.0-beta\\.6 v1\\.2\\.0-beta\\.5 v1\\.2\\.0-beta\\.4 v1\\.2\\.0-beta\\.3 v1\\.2\\.0-beta\\.2 v1\\.2\\.0-beta\\.1/
  `)
  await expect(variant(page, "horizontal")).toMatchAriaSnapshot(`
    - region "horizontal":
      - region "Talks":
        - list:
          - listitem: Opening talk Ada Lovelace
          - listitem: Tokens that last Grace Hopper
          - listitem: Focus, traced Margaret Hamilton
          - listitem: Small components Alan Kay
          - listitem: Closing panel The team
  `)
})
