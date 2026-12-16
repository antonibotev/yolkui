import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Pagination's accessibility in a real browser: axe on the first, a middle and the last
// page in both themes (with real colours, so contrast is checked too), and ARIA
// snapshots of the tree a screen reader gets. The page-structure rules are off: a
// fixture is not a page.

const sink = "/fixtures/pagination/kitchen-sink"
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
  test(`has no axe violations in the middle, on the first and on the last page · ${theme}`, async ({ page }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    const nav = variant(page, "demo").getByRole("navigation")
    await nav.getByRole("button", { name: "Page 1", exact: true }).filter({ visible: true }).click()
    expect(await axe(page)).toEqual([])
    await nav.getByRole("button", { name: "Page 20", exact: true }).filter({ visible: true }).click()
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of a row of links and of the parts, with an inactive Previous", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.goto(sink)
  await expect(variant(page, "links")).toMatchAriaSnapshot(`
    - region "links":
      - navigation "Articles pages":
        - list:
          - listitem:
            - link "Go to previous page":
              - /url: "?page=1"
              - text: Previous
          - listitem:
            - link "Page 1":
              - /url: "?page=1"
          - listitem:
            - link "Page 2":
              - /url: "?page=2"
          - listitem:
            - link "Page 3":
              - /url: "?page=3"
          - listitem:
            - link "Page 4":
              - /url: "?page=4"
          - listitem:
            - link "Page 5":
              - /url: "?page=5"
          - listitem:
            - link "Page 8":
              - /url: "?page=8"
          - listitem:
            - link "Go to next page":
              - /url: "?page=3"
              - text: Next
  `)
  await expect(variant(page, "parts")).toMatchAriaSnapshot(`
    - region "parts":
      - navigation "Results pages":
        - list:
          - listitem:
            - link "Go to previous page" [disabled]: Previous
          - listitem:
            - link "1":
              - /url: "#"
          - listitem:
            - link "2":
              - /url: "#"
          - listitem:
            - link "3":
              - /url: "#"
          - listitem
          - listitem:
            - link "Go to next page":
              - /url: "#"
              - text: Next
  `)
})
