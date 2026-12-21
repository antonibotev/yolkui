import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { hydrated } from "./helpers"

// Select's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/select/kitchen-sink"

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
  // Base UI names each control from its label once React has hydrated; the server's
  // HTML has no name on it yet. The checks are of the loaded page.
  await hydrated(page.getByRole("combobox").first())
}

// Base UI's focus guards (Floating UI's: an aria-hidden span with tabindex 0 at each
// side of the open list) pass focus on the moment Tab reaches one, so a reader never
// stops on them; axe's aria-hidden-focus flags them while a list that is not modal
// (multiple) is open. "Tab from an open list never rests on a hidden focus guard"
// below proves they pass focus on, so they are left out.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with each variant's list open · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "Escape closes each list")
    // An axe run per variant: GitHub's runners took over 30s.
    test.slow()
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    const list = page.getByRole("listbox")
    for (const variant of await page.locator("[data-variant]").all()) {
      const trigger = variant.locator('[data-slot=select-trigger]:not([aria-disabled="true"])').first()
      if (!(await trigger.count())) continue
      await trigger.scrollIntoViewIfNeeded()
      await trigger.click()
      await expect(list).toBeVisible()
      // The arrow keys light an item, so the highlighted colours are checked too.
      await page.keyboard.press("ArrowDown")
      await page.waitForTimeout(200)
      // The list fades in. On a slow machine axe caught it half way and read every
      // item's text as too faint.
      await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {}))))
      const variantName = await variant.getAttribute("data-variant")
      expect(await axe(page), `${variantName} open`).toEqual([])
      await page.keyboard.press("Escape")
      await expect(list).toBeHidden()
    }
  })
}

test("Tab from an open list never rests on a hidden focus guard, forward or back", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard focus")
  await page.goto(sink)
  for (const variant of ["demo", "multiple", "not modal"]) {
    for (const key of ["Tab", "Shift+Tab"]) {
      const trigger = page.locator(`[data-variant="${variant}"]`).getByRole("combobox")
      await trigger.click()
      await expect(page.getByRole("listbox")).toBeVisible()
      await page.keyboard.press(key)
      await expect
        .poll(() => page.evaluate(() => document.activeElement?.closest("[data-base-ui-focus-guard], [aria-hidden=true]") === null))
        .toBe(true)
      expect(await page.evaluate(() => document.activeElement !== document.body), `${variant} ${key}`).toBe(true)
      await page.keyboard.press("Escape")
    }
  }
})

test("the tree of a closed and an open select", async ({ page }) => {
  await page.goto(sink)
  const demo = page.locator('[data-variant="demo"]')
  await expect(demo).toMatchAriaSnapshot(`
    - region "demo":
      - text: Fruit
      - combobox "Fruit": Banana
      - paragraph: Delivered on Thursdays.
  `)
  await demo.getByRole("combobox").click()
  await expect(page.getByRole("listbox")).toMatchAriaSnapshot(`
    - listbox "Fruit":
      - option "Apple"
      - option "Banana" [selected]
      - option "Blueberry"
      - option "Grapes"
      - option "Pineapple"
  `)
})

test("the tree of groups, multiple, read-only and disabled", async ({ page }) => {
  await page.goto(sink)
  await page.locator('[data-variant="groups"]').getByRole("combobox").click()
  await expect(page.getByRole("listbox")).toMatchAriaSnapshot(`
    - listbox "Produce":
      - group "Fruit":
        - option "Apple"
        - option "Banana"
        - option "Durian (sold out)" [disabled]
      - group "Vegetables":
        - option "Carrot"
        - option "Leek"
  `)
  await page.keyboard.press("Escape")
  await page.locator('[data-variant="multiple"]').getByRole("combobox").click()
  await expect(page.getByRole("listbox")).toMatchAriaSnapshot(`
    - listbox "Languages":
      - option "JavaScript" [selected]
      - option "TypeScript" [selected]
      - option "Python"
      - option "Rust"
      - option "Go"
  `)
  await page.keyboard.press("Escape")
  await expect(page.locator('[data-variant="read-only"]')).toMatchAriaSnapshot(`
    - region "read-only":
      - text: Billing currency
      - combobox "Billing currency": Euro (EUR)
      - paragraph: Set by your organization's owner.
  `)
  await expect(page.locator('[data-variant="disabled"]')).toMatchAriaSnapshot(`
    - region "disabled":
      - text: Region
      - combobox "Region" [disabled]: Europe (Frankfurt)
      - paragraph: The region is set when the project is created.
      - text: Plan
      - combobox "Plan" [disabled]: Pro
  `)
})
