import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Input Group's accessibility in a real browser: axe in each state and both themes
// (with real colours, so contrast is checked too), and ARIA snapshots of the tree a
// screen reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/input-group/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// A disabled field's addon text fades with it, but it is a span beside the input, so
// axe cannot tell it belongs to an inactive control and holds it to 4.5:1; WCAG 1.4.3
// exempts an inactive control's text. The native disabled input is skipped by axe.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-slot=input-group]:has(input:disabled) [data-slot=input-group-addon]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, with a field focused and a button under the pointer · ${theme}`, async ({ page, isMobile }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    await variant(page, "invalid").getByRole("textbox").focus()
    if (!isMobile) await variant(page, "addons").getByRole("button", { name: "Copy" }).hover()
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of addons, an invalid group, a disabled one and RTL", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "addons")).toMatchAriaSnapshot(`
    - region "addons":
      - group:
        - textbox "Search components"
      - group:
        - textbox "Workspace address": yolkui
        - text: https:// .app
      - group:
        - textbox "Install command": npx @yolkui/cli add button
        - button "Copy"
  `)
  await expect(variant(page, "invalid")).toMatchAriaSnapshot(`
    - region "invalid":
      - text: Domain
      - group:
        - text: https://
        - textbox "Domain" [invalid]: yolk ui
      - alert: Use letters, numbers and hyphens only.
  `)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - group:
        - text: https://
        - textbox "Disabled site" [disabled]: yolkui.com
  `)
  await expect(variant(page, "rtl")).toMatchAriaSnapshot(`
    - region "rtl":
      - group:
        - textbox "عنوان مساحة العمل": yolkui
        - text: https://
        - button "مسح"
  `)
})
