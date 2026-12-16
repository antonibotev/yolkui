import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Segmented Control's accessibility in a real browser: axe in each state and both themes
// (with real colours, so contrast is checked too), and ARIA snapshots of the tree a
// screen reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/segmented-control/kitchen-sink"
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
  test(`has no axe violations as it loads, with the first item of each control picked, and with the tooltip open · ${theme}`, async ({ page, isMobile }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const group of await page.getByRole("radiogroup").all()) await group.getByRole("radio").first().click({ force: true })
    expect(await axe(page)).toEqual([])
    test.skip(isMobile, "tooltips open on hover and focus")
    await variant(page, "disabled").getByRole("radio", { name: "Same day" }).hover()
    const tip = page.getByRole("tooltip")
    await expect(tip).toBeVisible()
    await expect.poll(() => tip.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of a control, a disabled item, a read-only and a disabled control, and one named by its legend", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - radiogroup "Range":
        - radio "Day"
        - radio "Week" [checked]
        - radio "Month"
  `)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - radiogroup "Delivery":
        - radio "Standard" [checked]
        - radio "Express"
        - radio "Same day" [disabled]
  `)
  await expect(variant(page, "read only")).toMatchAriaSnapshot(`
    - region "read only":
      - radiogroup "Plan":
        - radio "Solo"
        - radio "Team" [checked]
  `)
  await expect(variant(page, "disabled control")).toMatchAriaSnapshot(`
    - region "disabled control":
      - radiogroup "Region" [disabled]:
        - radio "Europe" [checked] [disabled]
        - radio "Americas" [disabled]
  `)
  await expect(variant(page, "in a fieldset")).toMatchAriaSnapshot(`
    - region "in a fieldset":
      - group "Units":
        - radiogroup:
          - radio "Metric" [checked]
          - radio "Imperial"
  `)
})
