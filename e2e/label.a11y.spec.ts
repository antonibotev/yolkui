import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Label's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the controls it names. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/label/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// A Label beside a disabled control fades with it; axe cannot tell the label belongs
// to an inactive control (the control is before it, not inside it) and holds it to
// 4.5:1, which WCAG 1.4.3 exempts.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-disabled] ~ [data-slot=label]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with every enabled control changed through its label · ${theme}`, async ({ page }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const text of ["Accept the terms", "Always dark", "Wi-Fi", "الإشعارات"]) await page.locator("[data-slot=label]", { hasText: text }).click()
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of the controls each Label names", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - radiogroup "Appearance":
        - radio "Always light" [checked]
        - text: Always light
        - radio "Always dark"
        - text: Always dark
        - radio "Match the system" [disabled]
        - text: Match the system
  `)
  await expect(variant(page, "checkbox")).toMatchAriaSnapshot(`
    - region "checkbox":
      - checkbox "Accept the terms" [checked]
      - text: Accept the terms
      - checkbox "Join the beta" [disabled]
      - text: Join the beta
  `)
  await expect(variant(page, "switch")).toMatchAriaSnapshot(`
    - region "switch":
      - switch "Wi-Fi" [checked]
      - text: Wi-Fi
      - switch "Airplane mode"
      - text: Airplane mode
  `)
  await expect(variant(page, "text field")).toMatchAriaSnapshot(`
    - region "text field":
      - text: City
      - textbox "City"
  `)
})
