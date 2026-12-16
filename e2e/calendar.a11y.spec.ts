import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { calendarsReady } from "./helpers"

// Calendar's accessibility in a real browser: axe in both themes, at rest and with the
// date picker open (real colours, and label-in-name, which jsdom's axe never runs), and
// ARIA snapshots of the tree a screen reader gets. The page-structure rules are off: a
// fixture is not a page.

const sink = "/fixtures/calendar/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function axe(page: Page) {
  // Every calendar's arrows sit in a nav named "Navigation bar" (react-day-picker's),
  // so twelve calendars on one fixture repeat it: landmark-unique is off here only.
  // Base UI's focus guards beside the open date picker are left out, as in every popup's spec.
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one", "landmark-unique"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations, label-in-name included, at rest and with the date picker open · ${theme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
    await page.goto(sink)
    await calendarsReady(page)
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme)
    expect(await axe(page)).toEqual([])
    await variant(page, "date picker").getByRole("button").first().click()
    const dialog = page.getByRole("dialog")
    await expect(dialog).toBeVisible()
    await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of a month: arrows, a grid named by the month, rows of days named by their dates", async ({ page }) => {
  await page.goto(sink)
  await calendarsReady(page)
  await expect(variant(page, "disabled").locator("nav")).toMatchAriaSnapshot(`
    - navigation "Navigation bar":
      - button "Go to the Previous Month" [disabled]
      - button "Go to the Next Month"
  `)
  await expect(variant(page, "fixed month").getByRole("row").first()).toMatchAriaSnapshot(`
    - row /Sunday, November 1, \\d+ Monday, November 2, \\d+ Tuesday, November 3, \\d+ Wednesday, November 4, \\d+ Thursday, November 5, \\d+ Friday, November 6, \\d+ Saturday, November 7, \\d+/:
      - gridcell /Sunday, November 1, \\d+/:
        - button /Sunday, November 1, \\d+/
      - gridcell /Monday, November 2, \\d+/:
        - button /Monday, November 2, \\d+/
      - gridcell /Tuesday, November 3, \\d+/:
        - button /Tuesday, November 3, \\d+/
      - gridcell /Wednesday, November 4, \\d+/:
        - button /Wednesday, November 4, \\d+/
      - gridcell /Thursday, November 5, \\d+/:
        - button /Thursday, November 5, \\d+/
      - gridcell /Friday, November 6, \\d+/:
        - button /Friday, November 6, \\d+/
      - gridcell /Saturday, November 7, \\d+/:
        - button /Saturday, November 7, \\d+/
  `)
})
