import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Date Picker's accessibility in a real browser: axe closed and with the calendar open,
// in both themes (real colours, so contrast is checked too), and ARIA snapshots of the
// tree a screen reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/date-picker/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// A disabled field's label and description fade with it (WCAG 1.4.3 exempts an inactive
// control's text), and Base UI's focus guards beside an open popup are not content.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-slot=field][data-disabled]")
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations closed and with the calendar open · ${theme}`, async ({ page }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    await variant(page, "range").getByRole("button", { name: /^Choose a date/ }).click()
    const dialog = page.getByRole("dialog")
    await expect(dialog).toBeVisible()
    await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of a field with its button, and of the open calendar's dialog", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - text: Start date
      - group "Start date":
        - spinbutton "month Start date"
        - spinbutton "day Start date"
        - spinbutton "year Start date"
        - button "Choose a date Start date"
      - paragraph: Type it, or pick it from the calendar.
  `)
  await variant(page, "stays-open").getByRole("button", { name: "Choose a date, Several tries" }).click()
  await expect(page.getByRole("dialog")).toMatchAriaSnapshot(`
    - dialog "Choose a date":
      - navigation "Navigation bar":
        - button "Go to the Previous Month"
        - button "Go to the Next Month"
      - status: November 2026
      - grid "November 2026"
  `)
})
