import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Dropdown Menu's accessibility in a real browser: axe in each state and both themes
// (with real colours, so contrast is checked too: a lit row, a destructive row lit, a
// disabled row), and ARIA snapshots of the tree a screen reader gets. The page-structure
// rules are off: a fixture is not a page.

const sink = "/fixtures/dropdown-menu/kitchen-sink"

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// Base UI's focus guards (an aria-hidden span with tabindex 0 at each side of the
// popup) pass focus on the moment Tab reaches one; Tab closes the menu (tested in
// tests/dropdown-menu.test.tsx), so focus never rests there. They are left out.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

async function settled(page: Page) {
  for (const menu of await page.getByRole("menu").all()) await expect.poll(() => menu.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with each variant's menu open and its last row lit · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus lights the rows")
    test.slow()
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const variant of await page.locator("section[data-variant]").all()) {
      const trigger = variant.locator('[aria-haspopup="menu"]:not([aria-disabled="true"])').first()
      if (!(await trigger.count())) continue
      const name = await variant.getAttribute("data-variant")
      await trigger.focus()
      await page.keyboard.press("Enter")
      await expect(page.getByRole("menu")).toBeVisible()
      await settled(page)
      expect(await axe(page), `${name} open`).toEqual([])
      // The last row lit: the demo's destructive one, a disabled one in some.
      await page.keyboard.press("End")
      expect(await axe(page), `${name} last row lit`).toEqual([])
      await page.keyboard.press("Escape")
      await expect(page.getByRole("menu")).toHaveCount(0)
    }
  })

  test(`has no axe violations with a submenu open · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    await openIn(page, theme)
    await page.locator('[data-variant="demo"]').getByRole("button").focus()
    await page.keyboard.press("Enter")
    await page.getByRole("menuitem", { name: "Move to" }).focus()
    await page.keyboard.press("ArrowRight")
    await expect(page.getByRole("menu")).toHaveCount(2)
    await settled(page)
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of a closed and an open menu, and of a submenu", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard focus")
  await page.goto(sink)
  const demo = page.locator('[data-variant="demo"]')
  await expect(demo).toMatchAriaSnapshot(`
    - region "demo":
      - button "Options"
  `)
  await demo.getByRole("button").click()
  await expect(page.getByRole("menu", { name: "Options" })).toMatchAriaSnapshot(`
    - menu "Options":
      - menuitem "Rename"
      - menuitem "Duplicate"
      - menuitem "Move to"
      - separator
      - menuitem "Delete project"
  `)
  await page.getByRole("menuitem", { name: "Move to" }).focus()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByRole("menu", { name: "Move to" })).toMatchAriaSnapshot(`
    - menu "Move to":
      - menuitem "Inbox"
      - menuitem "Archive"
      - menuitem "Shared (read-only)" [disabled]
  `)
})

test("the tree of checkbox and radio items, a link menu, and a disabled trigger", async ({ page, isMobile }) => {
  test.skip(isMobile, "Escape")
  await page.goto(sink)
  await page.locator('[data-variant="checkboxes"]').getByRole("button").click()
  await expect(page.getByRole("menu", { name: "View" })).toMatchAriaSnapshot(`
    - menu "View":
      - group "Show":
        - menuitemcheckbox "Status bar" [checked]
        - menuitemcheckbox "Activity bar"
        - menuitemcheckbox "Panel" [checked]
      - separator
      - group "Density":
        - menuitemradio "Compact" [checked]
        - menuitemradio "Comfortable"
  `)
  await page.keyboard.press("Escape")
  await expect(page.getByRole("menu")).toHaveCount(0)
  await page.locator('[data-variant="links"]').getByRole("button").click()
  await expect(page.getByRole("menu", { name: "Guides" })).toMatchAriaSnapshot(`
    - menu "Guides":
      - menuitem "Installation"
      - menuitem "CLI"
      - menuitem "Theming"
  `)
  await page.keyboard.press("Escape")
  await expect(page.getByRole("menu")).toHaveCount(0)
  await expect(page.locator('[data-variant="disabled trigger"]')).toMatchAriaSnapshot(`
    - region "disabled trigger":
      - button "Share" [disabled]
  `)
})
