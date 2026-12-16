import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Tabs' accessibility in a real browser: axe in each state and both themes (with real
// colours, so contrast is checked too), and ARIA snapshots of the tree a screen reader
// gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/tabs/kitchen-sink"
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
  test(`has no axe violations as it loads, with the last tab of each list open, and with the tooltip open · ${theme}`, async ({ page, isMobile }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const list of await page.getByRole("tablist").all()) await list.getByRole("tab").last().click()
    expect(await axe(page)).toEqual([])
    test.skip(isMobile, "tooltips open on hover and focus")
    await variant(page, "disabled").getByRole("tab", { name: "Audit log" }).hover()
    const tip = page.getByRole("tooltip")
    await expect(tip).toBeVisible()
    await expect.poll(() => tip.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of tabs with their panel, a disabled tab, and tabs opened by Enter", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - tablist "Settings":
        - tab "Account" [selected]
        - tab "Password"
        - tab "Billing"
      - tabpanel "Account": Your name and email, as your team sees them.
  `)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - tablist "Workspace":
        - tab "Overview" [selected]
        - tab "Audit log" [disabled]
        - tab "Members"
      - tabpanel "Overview": Projects, usage and recent activity.
  `)
  await expect(variant(page, "manual activation")).toMatchAriaSnapshot(`
    - region "manual activation":
      - tablist "Document state":
        - tab "Draft" [selected]
        - tab "Published"
      - tabpanel "Draft": Only you can see it.
  `)
})
