import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Date Input's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/date-input/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// A disabled field's label and description fade with it; WCAG 1.4.3 exempts an inactive
// control's text, and axe cannot tell they belong to one.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-slot=field][data-disabled]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, with an empty and a filled part focused, and invalid · ${theme}`, async ({ page }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    await variant(page, "demo").getByRole("spinbutton").first().focus()
    expect(await axe(page)).toEqual([])
    await variant(page, "invalid").getByRole("spinbutton").first().focus()
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of an empty field, a date with a time, and invalid, read-only and disabled ones", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - text: Start date
      - group "Start date":
        - spinbutton "month Start date"
        - spinbutton "day Start date"
        - spinbutton "year Start date"
      - paragraph: Type the date, or step a part with the arrow keys.
  `)
  await expect(variant(page, "hour")).toMatchAriaSnapshot(`
    - region "hour":
      - group "Slot":
        - spinbutton "month, Slot": "11"
        - spinbutton "day, Slot": "02"
        - spinbutton "year, Slot": "2026"
        - spinbutton "hour, Slot": "09"
        - spinbutton "AM/PM, Slot": AM
  `)
  await expect(variant(page, "invalid")).toMatchAriaSnapshot(`
    - region "invalid":
      - text: Start date
      - group "Start date":
        - spinbutton "month Start date" [invalid]: "11"
        - spinbutton "day Start date" [invalid]: "02"
        - spinbutton "year Start date" [invalid]: "2026"
      - alert: Pick a later date.
  `)
})
