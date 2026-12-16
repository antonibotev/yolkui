import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Progress's accessibility in a real browser: axe in both themes (real colours, so the
// label and value are checked), and ARIA snapshots of the tree a screen reader gets.
// The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/progress/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations, also once the upload has finished · ${theme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
    await page.goto(sink)
    await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
    const axe = async () =>
      (await new AxeBuilder({ page }).disableRules(["region", "landmark-one-main", "page-has-heading-one"]).analyze()).violations.map(
        (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
      )
    expect(await axe()).toEqual([])
    await variant(page, "upload").getByRole("button").click()
    await expect(variant(page, "upload").getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100", { timeout: 10_000 })
    expect(await axe()).toEqual([])
  })
}

test("the tree of a bar with its value, in its own words, and indeterminate", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - progressbar "Upload progress"
  `)
  await expect(variant(page, "format")).toMatchAriaSnapshot(`
    - region "format":
      - progressbar "Downloading backup.zip"
  `)
  await expect(variant(page, "indeterminate")).toMatchAriaSnapshot(`
    - region "indeterminate":
      - progressbar "Preparing your export…"
  `)
})
