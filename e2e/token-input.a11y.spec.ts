import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Token Input's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/token-input/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

// The tokens of a disabled field are left out: the field fades once, tokens and all, and
// WCAG's contrast rule leaves out a control that is not active. axe exempts the disabled
// input by itself but cannot tell that the tokens beside it belong to it.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-slot=token-input]:has(:disabled) [data-slot=token-input-token]")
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
      - list:
        - listitem:
          - text: design
          - button "Remove design"
        - listitem:
          - text: react
          - button "Remove react"
      - textbox "Tags":
        - /placeholder: Add a tag
      - status
  `)
  await expect(variant(page, "max")).toMatchAriaSnapshot(`
    - region "max":
      - text: Interests
      - list:
        - listitem:
          - text: travel
          - button "Remove travel"
        - listitem:
          - text: food
          - button "Remove food"
      - textbox "Interests":
        - /placeholder: Add an interest
      - status
      - paragraph: 2 of 3 chosen.
  `)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - text: Labels
      - list:
        - listitem: bug
        - listitem: billing
      - textbox "Labels" [disabled]
      - status
      - paragraph: Only an admin can change labels.
      - text: Reviewers
      - list:
        - listitem: Grace
        - listitem: Alan
      - textbox "Reviewers"
      - status
      - paragraph: The team lead sets the reviewers.
  `)
})
