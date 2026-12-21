import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Table's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/table/kitchen-sink"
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
  // Wide enough that every table fits: on a narrow screen one that overflows by a hair
  // gets its scroll region, which is right and is tested in table.spec.ts.
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - table "Your invoices from this year.":
        - caption: Your invoices from this year.
        - rowgroup:
          - row "Invoice Status Method Amount":
            - columnheader "Invoice"
            - columnheader "Status"
            - columnheader "Method"
            - columnheader "Amount"
        - rowgroup:
          - row /INV-\\d+ Paid Card \\$\\d+\\.\\d+/:
            - cell /INV-\\d+/
            - cell "Paid"
            - cell "Card"
            - cell /\\$\\d+\\.\\d+/
          - row /INV-\\d+ Pending Bank transfer \\$\\d+\\.\\d+/:
            - cell /INV-\\d+/
            - cell "Pending"
            - cell "Bank transfer"
            - cell /\\$\\d+\\.\\d+/
          - row /INV-\\d+ Unpaid Card \\$\\d+\\.\\d+/:
            - cell /INV-\\d+/
            - cell "Unpaid"
            - cell "Card"
            - cell /\\$\\d+\\.\\d+/
          - row /INV-\\d+ Paid PayPal \\$\\d+\\.\\d+/:
            - cell /INV-\\d+/
            - cell "Paid"
            - cell "PayPal"
            - cell /\\$\\d+\\.\\d+/
  `)
  await expect(variant(page, "sort")).toMatchAriaSnapshot(`
    - region "sort":
      - table "Team members":
        - rowgroup:
          - row "Name Role Projects":
            - columnheader "Name":
              - button "Name"
            - columnheader "Role":
              - button "Role"
            - columnheader "Projects":
              - button "Projects"
        - rowgroup:
          - row /Ada Lovelace Owner \\d+/:
            - cell "Ada Lovelace"
            - cell "Owner"
            - cell /\\d+/
          - row "Alan Kay Viewer 3":
            - cell "Alan Kay"
            - cell "Viewer"
            - cell "3"
          - row "Grace Hopper Editor 7":
            - cell "Grace Hopper"
            - cell "Editor"
            - cell "7"
          - row "Margaret Hamilton Editor 9":
            - cell "Margaret Hamilton"
            - cell "Editor"
            - cell "9"
  `)
  await expect(variant(page, "selection")).toMatchAriaSnapshot(`
    - region "selection":
      - table "Files":
        - rowgroup:
          - row "Select every file Name Changed Size":
            - columnheader "Select every file":
              - checkbox "Select every file" [checked=mixed]
            - columnheader "Name"
            - columnheader "Changed"
            - columnheader "Size"
        - rowgroup:
          - row "Select brand-guidelines.pdf brand-guidelines.pdf March 3 2.4 MB":
            - cell "Select brand-guidelines.pdf":
              - checkbox "Select brand-guidelines.pdf"
            - cell "brand-guidelines.pdf"
            - cell "March 3"
            - cell "2.4 MB"
          - row /Select homepage\\.fig homepage\\.fig March 9 \\d+ MB/ [selected]:
            - cell "Select homepage.fig":
              - checkbox "Select homepage.fig" [checked]
            - cell "homepage.fig"
            - cell "March 9"
            - cell /\\d+ MB/
          - row /Select launch-plan\\.docx launch-plan\\.docx March \\d+ \\d+ KB/:
            - cell "Select launch-plan.docx":
              - checkbox "Select launch-plan.docx"
            - cell "launch-plan.docx"
            - cell /March \\d+/
            - cell /\\d+ KB/
      - status: 1 of 3 files selected.
  `)
})
