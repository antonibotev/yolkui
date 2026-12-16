import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Toggle Group's accessibility in a real browser: axe in each state and both themes
// (with real colours, so contrast is checked too), and ARIA snapshots of the tree a
// screen reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/toggle-group/kitchen-sink"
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
  test(`has no axe violations as it loads, with every enabled item switched, and with the disabled item's tooltip open · ${theme}`, async ({ page, isMobile }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const item of await page.locator('[data-slot=toggle-group-item]:not([aria-disabled="true"])').all()) await item.click()
    expect(await axe(page)).toEqual([])
    test.skip(isMobile, "tooltips open on hover and focus")
    await variant(page, "disabled").getByRole("button", { name: "Justify" }).hover()
    const tip = page.getByRole("tooltip")
    await expect(tip).toBeVisible()
    // axe reads contrast through the fade, so wait for it to end.
    await expect.poll(() => tip.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of a multiple group, a joined pair of groups, a disabled item and a disabled group", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - group "Text formatting":
        - button "Bold" [pressed]
        - button "Italic"
        - button "Underline"
  `)
  await expect(variant(page, "outline")).toMatchAriaSnapshot(`
    - region "outline":
      - group "Status":
        - button "Open" [pressed]
        - button "Draft"
        - button "Closed"
      - group "Density":
        - button "Compact"
        - button "Comfortable" [pressed]
  `)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - group "Paragraph alignment":
        - button "Align left" [pressed]
        - button "Align right"
        - button "Justify" [disabled]
  `)
  await expect(variant(page, "disabled group")).toMatchAriaSnapshot(`
    - region "disabled group":
      - group "Locked alignment" [disabled]:
        - button "Locked left" [disabled] [pressed]
        - button "Locked center" [disabled]
  `)
})
