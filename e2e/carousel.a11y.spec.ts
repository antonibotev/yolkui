import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Carousel's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/carousel/kitchen-sink"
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
      - region "Numbers":
        - group "1 of 5"
        - group "2 of 5"
        - group "3 of 5"
        - group "4 of 5"
        - group "5 of 5"
        - button "Previous slide" [disabled]
        - button "Next slide"
  `)
  await expect(variant(page, "indicators")).toMatchAriaSnapshot(`
    - region "indicators":
      - region "Numbers with dots":
        - group "1 of 4"
        - group "2 of 4"
        - group "3 of 4"
        - group "4 of 4"
        - button "Previous slide" [disabled]
        - button "Next slide"
        - group "Choose slide":
          - button "Slide 1" [disabled]
          - button "Slide 2"
          - button "Slide 3"
          - button "Slide 4"
  `)
  await expect(variant(page, "autoplay")).toMatchAriaSnapshot(`
    - region "autoplay":
      - region "Numbers that rotate":
        - button "Stop slide rotation"
        - group "1 of 5"
        - group "2 of 5"
        - group "3 of 5"
        - group "4 of 5"
        - group "5 of 5"
        - button "Previous slide"
        - button "Next slide"
  `)
})
