import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Code Block's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/code-block/kitchen-sink"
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
      - text: app/api/invoices/route.ts
      - button "Copy"
      - status
      - group "app/api/invoices/route.ts":
        - code: "export async function GET() { const invoices = await db.invoice.findMany({ where: { paid: false } }) return Response.json(invoices) }"
  `)
  await expect(variant(page, "diff")).toMatchAriaSnapshot(`
    - region "diff":
      - text: package.json
      - group "Changes in package.json":
        - code: "/\\"dependencies\\": \\\\{ \\"react\\": \\"\\\\d+\\\\.\\\\d+\\\\.1\\", − \\"react\\": \\"\\\\d+\\\\.\\\\d+\\\\.0\\", \\\\+ \\"next\\": \\"\\\\d+\\\\.\\\\d+\\\\.0\\" \\\\}/"
  `)
  await expect(variant(page, "line numbers")).toMatchAriaSnapshot(`
    - region "line numbers":
      - group "total.js":
        - code: "function total(items) { return items.reduce((sum, item) => sum + item.price, 0) } console.log(total(cart))"
  `)
})
