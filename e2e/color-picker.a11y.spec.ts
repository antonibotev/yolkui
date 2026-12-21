import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Color Picker's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/color-picker/kitchen-sink"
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
      - group "Brand color":
        - slider "Saturation and brightness"
        - group:
          - slider "Hue": /\\d+/
        - textbox "Hex color": "#0ea5e9"
        - group "Presets":
          - button "Sky" [pressed]
          - button "Emerald"
          - button "Amber"
          - button "Rose"
          - button "Violet"
          - button "Slate"
  `)
  await expect(variant(page, "presets")).toMatchAriaSnapshot(`
    - region "presets":
      - group "Label color":
        - group "Label colors":
          - button "Red"
          - button "Orange"
          - button "Yellow"
          - button "Green"
          - button "Blue" [pressed]
          - button "Purple"
          - button "Pink"
          - button "Gray"
      - paragraph: Blue
  `)
  await expect(variant(page, "alpha")).toMatchAriaSnapshot(`
    - region "alpha":
      - group "Overlay color":
        - slider "Saturation and brightness"
        - group:
          - slider "Hue": /\\d+/
        - group:
          - slider "Alpha": /\\d+/
        - textbox "Hex color": "#8b5cf680"
  `)
})
