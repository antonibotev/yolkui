import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Donut Chart's accessibility in a real browser: axe in both modes (with real colours, so
// so axe checks contrast too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/donut-chart/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).disableRules(["region", "landmark-one-main", "page-has-heading-one"]).analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const mode of ["light", "dark"] as const) {
  test(`has no axe violations · ${mode}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("mode", t), mode)
    await page.goto(sink)
    await page.waitForFunction((t) => document.documentElement.dataset.mode === t, mode)
    await expect(page.locator("section[data-variant]").first()).toBeVisible()
    expect(await axe(page)).toEqual([])
  })
}

// Written by --update-snapshots --update-source-method=overwrite, then read line by line.
test("the tree a screen reader gets", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - group "Visitors by device":
        - text: /\\d+,\\d+ Visitors/
        - list:
          - listitem: /Desktop \\d+,\\d+ \\d+%/
          - listitem: /Mobile \\d+,\\d+ \\d+%/
          - listitem: /Tablet \\d+,\\d+ \\d+%/
  `)
})
