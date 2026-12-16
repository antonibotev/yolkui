import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Breadcrumb's accessibility in a real browser: axe at rest and with the menu open in
// both themes (with real colours, so contrast is checked too), and ARIA snapshots of
// the tree a screen reader gets. The page-structure rules are off: a fixture is not a
// page.

const sink = "/fixtures/breadcrumb/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one", "landmark-unique"])
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads and with the hidden steps' menu open · ${theme}`, async ({ page }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    await page.getByRole("button", { name: "Show hidden steps" }).click()
    const menu = page.getByRole("menu")
    await expect(menu).toBeVisible()
    await expect.poll(() => menu.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of a path, a shortened one with a menu button, and a decorative ellipsis", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - navigation "Breadcrumb":
        - list:
          - listitem:
            - link "Home":
              - /url: "#"
          - listitem:
            - link "Projects":
              - /url: "#"
          - listitem:
            - link "Atlas":
              - /url: "#"
          - listitem:
            - link "Settings" [disabled]
  `)
  await expect(variant(page, "ellipsis")).toMatchAriaSnapshot(`
    - region "ellipsis":
      - navigation "Breadcrumb":
        - list:
          - listitem:
            - link "Home":
              - /url: "#"
          - listitem:
            - button "Show hidden steps"
          - listitem:
            - link "Invoices":
              - /url: "#"
          - listitem:
            - link /March \\d+/ [disabled]
  `)
  await expect(variant(page, "decorative ellipsis")).toMatchAriaSnapshot(`
    - region "decorative ellipsis":
      - navigation "Breadcrumb, shortened":
        - list:
          - listitem:
            - link "Home":
              - /url: "#top"
          - listitem
          - listitem:
            - link "Invoices" [disabled]
  `)
})
