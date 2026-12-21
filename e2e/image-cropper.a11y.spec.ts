import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Image Cropper's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/image-cropper/kitchen-sink"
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
      - group "Cover photo":
        - img "Green hills under a blue sky with a sun and a cloud"
        - slider "Crop"
      - paragraph: /\\d+ × \\d+ pixels, from \\d+, \\d+/
  `)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - group "Cover photo" [disabled]:
        - img "Green hills under a blue sky with a sun and a cloud"
        - slider "Crop" [disabled]
      - paragraph: The cover is locked while the page is in review.
  `)
})
