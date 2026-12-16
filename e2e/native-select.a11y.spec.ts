import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Native Select's accessibility in a real browser: axe in each state and both themes
// (with real colours, so contrast is checked too), and ARIA snapshots of the tree a
// screen reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/native-select/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, with the last option of each select chosen and one focused · ${theme}`, async ({ page }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const select of await page.locator("select:enabled").all()) {
      const last = await select.locator("option:enabled").last().getAttribute("value")
      await select.selectOption(last!)
    }
    await variant(page, "demo").getByRole("combobox").focus()
    expect(await axe(page)).toEqual([])
  })
}

// Playwright's snapshot leaves out a select's optgroups and their options; Chromium's
// own tree holds them ("Europe", "Paris"…, checked over CDP), and the unit tests name them.
test("the tree of a select with its options, a placeholder with groups, and an invalid one", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - text: Country
      - combobox "Country":
        - option "Canada"
        - option "France"
        - option "Germany"
        - option "Switzerland" [selected]
        - option "United States"
      - paragraph: Used for tax and invoices.
  `)
  await expect(variant(page, "groups")).toMatchAriaSnapshot(`
    - region "groups":
      - text: Timezone
      - combobox "Timezone":
        - option "Select a timezone" [disabled] [selected]
  `)
  await expect(variant(page, "invalid")).toMatchAriaSnapshot(`
    - region "invalid":
      - text: Plan
      - combobox "Plan" [invalid]:
        - option "Select a plan" [disabled] [selected]
        - option "Free"
        - option "Pro"
        - option "Business"
      - alert: Choose a plan to continue.
  `)
})

test("the tree of a disabled select and a button group", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - text: Region
      - combobox "Region" [disabled]:
        - option "Europe (Frankfurt)" [selected]
        - option "United States (Virginia)"
      - paragraph: The region is set when the project is created.
  `)
  await expect(variant(page, "button group")).toMatchAriaSnapshot(`
    - region "button group":
      - group "Amount":
        - combobox "Currency":
          - option "EUR" [selected]
          - option "USD"
          - option "GBP"
        - textbox "Amount":
          - /placeholder: "0.00"
      - group "Export":
        - combobox "Format":
          - option "CSV" [selected]
          - option "Excel"
          - option "JSON"
        - button "Export"
  `)
})
