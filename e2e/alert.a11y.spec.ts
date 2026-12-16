import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Alert's accessibility in a real browser: axe at rest and with the buttons on the
// tints hovered, in both themes (with real colours, so contrast is checked too), and
// ARIA snapshots of the tree a screen reader gets. The page-structure rules are off: a
// fixture is not a page.

const sink = "/fixtures/alert/kitchen-sink"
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
  test(`has no axe violations at rest and with a button on a tint under the pointer · ${theme}`, async ({ page, isMobile }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    test.skip(isMobile, "no hover on touch")
    await variant(page, "subtle action").getByRole("button", { name: "Update card" }).hover()
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of a warning, a status with a close button, and a stacked alert with actions", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - alert: "Warning: Your trial ends in 3 days Add a card to keep your projects and everyone on your team."
  `)
  await expect(variant(page, "one line with a close")).toMatchAriaSnapshot(`
    - region "one line with a close":
      - status:
        - text: "Success: Saved"
        - button "Close"
      - button "After the alert"
  `)
  await expect(variant(page, "action")).toMatchAriaSnapshot(`
    - region "action":
      - status:
        - text: "Info: A new version is ready Restart to update. Your open work is saved first."
        - button "Restart"
      - alert:
        - text: "Error: Payment failed Your card was declined. Update it to keep your plan."
        - button "Update card"
        - button "Not now"
  `)
})
