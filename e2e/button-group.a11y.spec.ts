import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Button Group's accessibility in a real browser: axe in both modes (with real
// colours, so contrast is checked too), and ARIA snapshots of the tree a screen reader
// gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/button-group/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, mode: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("mode", t), mode)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.mode === t, mode)
}

async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const mode of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with a button in a group focused · ${mode}`, async ({ page }) => {
    await openIn(page, mode)
    expect(await axe(page)).toEqual([])
    await variant(page, "demo").getByRole("button", { name: "Archive" }).focus()
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of nested groups, separators and a field in a group", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - group "Message actions":
        - group "Navigation":
          - button "Go back"
        - group "File":
          - button "Archive"
          - button "Report"
        - group "Later":
          - button "Snooze"
          - button "More options"
  `)
  await expect(variant(page, "separator")).toMatchAriaSnapshot(`
    - region "separator":
      - group "Range":
        - button "Day"
        - button "Week"
        - button "Month"
      - group "Publish":
        - button "Publish"
        - button "Publish options"
      - group "Pagination":
        - text: /1–\\d+ of \\d+/
        - button "Previous page"
        - button "Next page"
  `)
  await expect(variant(page, "disabled inside")).toMatchAriaSnapshot(`
    - region "disabled inside":
      - group "Pages":
        - button "Previous"
        - button "Next" [disabled]
  `)
})
