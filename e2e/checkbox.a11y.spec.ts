import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Checkbox's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/checkbox/kitchen-sink"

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
  test(`has no axe violations as it loads, with every box that can change toggled, and with a disabled one's tooltip open · ${theme}`, async ({ page, isMobile }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const box of await page.locator('[data-slot=checkbox]:not([aria-disabled="true"]):not([aria-readonly="true"])').all()) {
      await box.click()
    }
    expect(await axe(page)).toEqual([])
    test.skip(isMobile, "tooltips open on hover and focus")
    await page.getByRole("checkbox", { name: "Require single sign-on" }).hover()
    const tip = page.getByRole("tooltip")
    await expect(tip).toBeVisible()
    // axe reads contrast through the fade, so wait for it to end.
    await expect.poll(() => tip.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    expect(await axe(page)).toEqual([])
  })
}

// A group's legend shows as text "": Playwright writes text that repeats its group's
// name that way. Chromium's own tree holds the legend's text (checked over CDP).
test("the tree of a checkbox, a group with its parent, and an invalid one", async ({ page }) => {
  await page.goto(sink)
  await expect(page.locator('[data-variant="demo"]')).toMatchAriaSnapshot(`
    - region "demo":
      - checkbox "Remember this device" [checked]
      - text: Remember this device
      - checkbox "Product updates"
      - text: Product updates
      - paragraph: A short email when something new ships, at most once a month.
  `)
  await expect(page.locator('[data-variant="group"]')).toMatchAriaSnapshot(`
    - region "group":
      - group "Notify me about":
        - text: ""
        - checkbox "All activity" [checked=mixed]
        - text: All activity
        - checkbox "Mentions" [checked]
        - text: Mentions
        - checkbox "Comments" [checked]
        - text: Comments
        - checkbox "New followers"
        - text: New followers
  `)
  await page.getByRole("checkbox", { name: "All activity" }).click()
  await expect(page.locator('[data-variant="group"]')).toMatchAriaSnapshot(`
    - region "group":
      - group "Notify me about":
        - text: ""
        - checkbox "All activity" [checked]
        - text: All activity
        - checkbox "Mentions" [checked]
        - text: Mentions
        - checkbox "Comments" [checked]
        - text: Comments
        - checkbox "New followers" [checked]
        - text: New followers
  `)
  await expect(page.locator('[data-variant="invalid"]')).toMatchAriaSnapshot(`
    - region "invalid":
      - checkbox "I agree to the terms" [invalid]
      - text: I agree to the terms
      - alert: Accept the terms to continue.
  `)
})

test("the tree of disabled, read-only, mixed and a disabled group", async ({ page }) => {
  await page.goto(sink)
  await expect(page.locator('[data-variant="disabled"]')).toMatchAriaSnapshot(`
    - region "disabled":
      - checkbox "Require single sign-on" [disabled]
      - text: Require single sign-on
      - checkbox "Daily backups" [checked] [disabled]
      - text: Daily backups
  `)
  await expect(page.locator('[data-variant="read-only"]')).toMatchAriaSnapshot(`
    - region "read-only":
      - checkbox "Keep an audit log" [checked]
      - text: Keep an audit log
      - paragraph: Set by your organization. Ask an admin to change it.
  `)
  await expect(page.locator('[data-variant="mixed, invalid checked"]')).toMatchAriaSnapshot(`
    - region "mixed, invalid checked":
      - checkbox "Some rows selected" [checked=mixed]
      - text: Some rows selected
      - checkbox "Checked but invalid" [checked] [invalid]
      - text: Checked but invalid
  `)
  await expect(page.locator('[data-variant="disabled group"]')).toMatchAriaSnapshot(`
    - region "disabled group":
      - group "Toppings":
        - text: ""
        - checkbox "Cheese" [checked] [disabled]
        - text: Cheese
        - checkbox "Olives" [disabled]
        - text: Olives
  `)
})
