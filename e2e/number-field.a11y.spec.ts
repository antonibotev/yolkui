import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Number Field's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/number-field/kitchen-sink"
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
      - text: Guests
      - group:
        - button "Decrease"
        - group:
          - textbox "Guests": "2"
        - button "Increase"
      - paragraph: Up to 8 a table.
  `)
  await expect(variant(page, "format")).toMatchAriaSnapshot(`
    - region "format":
      - text: Price
      - group:
        - button "Decrease"
        - group:
          - textbox "Price": /\\$\\d+\\.\\d+/
        - button "Increase"
      - text: Discount
      - group:
        - button "Decrease"
        - group:
          - textbox "Discount": /\\d+%/
        - button "Increase"
      - text: Weight
      - group:
        - button "Decrease"
        - group:
          - textbox "Weight": 2.5 kg
        - button "Increase"
  `)
  await expect(variant(page, "states")).toMatchAriaSnapshot(`
    - region "states":
      - text: Seats
      - group:
        - button "Decrease" [disabled]
        - group:
          - textbox "Seats" [disabled]: /\\d+/
        - button "Increase" [disabled]
      - paragraph: Your plan sets the seats.
      - text: Order number
      - group:
        - button "Decrease" [disabled]
        - group:
          - textbox "Order number": /\\d+/
        - button "Increase" [disabled]
      - paragraph: Set when the order was placed.
      - text: Guests
      - group:
        - button "Decrease"
        - group:
          - textbox "Guests" [invalid]: /\\d+/
        - button "Increase" [disabled]
      - alert: A table seats 8 at most.
  `)
})
