import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Input's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/input/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// A disabled FileInput's drawn button and text are spans (the native input under them
// is the control), so axe cannot tell they belong to an inactive control and holds
// them to 4.5:1; WCAG 1.4.3 exempts the text of an inactive component. A native
// disabled field is skipped by axe on its own.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude('[data-slot=field][data-disabled] [aria-hidden="true"]')
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, with a field focused, a password shown and a search cleared · ${theme}`, async ({ page }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    await variant(page, "addons").getByRole("button", { name: "Show password" }).click()
    await variant(page, "addons").getByRole("button", { name: "Clear search" }).click()
    await variant(page, "states").getByRole("textbox", { name: "Filled" }).focus()
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of every state, and of a search, a password and a number field", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "states")).toMatchAriaSnapshot(`
    - region "states":
      - textbox "Rest":
        - /placeholder: you@example.com
      - textbox "Filled": ada@yolkui.com
      - textbox "Invalid" [invalid]: ada@yolkui
      - textbox "Disabled" [disabled]:
        - /placeholder: you@example.com
      - textbox "Read-only": ada@yolkui.com
  `)
  await expect(variant(page, "addons")).toMatchAriaSnapshot(`
    - region "addons":
      - searchbox "Search components": Button group
      - button "Clear search"
      - textbox "Password": correct horse
      - button "Show password"
      - spinbutton "Weight": /\\d+/
      - text: kg
  `)
  await variant(page, "addons").getByRole("button", { name: "Show password" }).click()
  await expect(variant(page, "addons")).toMatchAriaSnapshot(`
    - region "addons":
      - searchbox "Search components": Button group
      - button "Clear search"
      - textbox "Password": correct horse
      - button "Show password" [pressed]
      - spinbutton "Weight": /\\d+/
      - text: kg
  `)
})

test("the tree of disabled addons and an RTL field", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "disabled addons")).toMatchAriaSnapshot(`
    - region "disabled addons":
      - textbox "Disabled password" [disabled]
      - button "Show password" [disabled]
      - searchbox "Disabled search" [disabled]: Card
  `)
  await expect(variant(page, "rtl")).toMatchAriaSnapshot(`
    - region "rtl":
      - searchbox "بحث": زر
      - button "Clear search"
      - textbox "كلمة المرور": secret
      - button "Show password"
  `)
})
