import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Input Otp's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/input-otp/kitchen-sink"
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
      - text: Verification code
      - group "Verification code":
        - textbox "Verification code"
        - textbox "Character 2 of 6"
        - textbox "Character 3 of 6"
        - textbox "Character 4 of 6"
        - textbox "Character 5 of 6"
        - textbox "Character 6 of 6"
      - paragraph: Enter the 6 digits we sent to your phone.
  `)
  await expect(variant(page, "form")).toMatchAriaSnapshot(`
    - region "form":
      - text: Verification code
      - group "Verification code":
        - textbox "Verification code"
        - textbox "Character 2 of 6"
        - textbox "Character 3 of 6"
        - textbox "Character 4 of 6"
        - textbox "Character 5 of 6"
        - textbox "Character 6 of 6"
      - paragraph: /We sent it to the number ending in \\d+\\./
      - button "Verify"
      - status
  `)
})
