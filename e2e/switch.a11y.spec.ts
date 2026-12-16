import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Switch's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/switch/kitchen-sink"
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
  test(`has no axe violations as it loads, with every switch that can change toggled, and with a disabled one's tooltip open · ${theme}`, async ({ page, isMobile }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const control of await page.locator('[data-slot=switch]:not([aria-disabled="true"]):not([aria-readonly="true"])').all()) {
      await control.click()
    }
    expect(await axe(page)).toEqual([])
    test.skip(isMobile, "tooltips open on hover and focus")
    await page.getByRole("switch", { name: "Audit log" }).hover()
    const tip = page.getByRole("tooltip")
    await expect(tip).toBeVisible()
    // axe reads contrast through the fade, so wait for it to end.
    await expect.poll(() => tip.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of switches, a settings list, a controlled one before and after, and an invalid one", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - switch "Email notifications" [checked]
      - text: Email notifications
      - switch "Focus mode"
      - text: Focus mode
      - paragraph: Mutes every notification until you turn it off.
  `)
  await expect(variant(page, "settings")).toMatchAriaSnapshot(`
    - region "settings":
      - text: Marketing emails
      - paragraph: News about features and offers, at most twice a month.
      - switch "Marketing emails"
      - text: Security alerts
      - paragraph: A sign-in from a new device or a changed password.
      - switch "Security alerts" [checked]
  `)
  await expect(variant(page, "controlled")).toMatchAriaSnapshot(`
    - region "controlled":
      - switch "Auto-save" [checked]
      - text: Auto-save
      - paragraph: Changes are saved as you type.
  `)
  await variant(page, "controlled").getByRole("switch").click()
  await expect(variant(page, "controlled")).toMatchAriaSnapshot(`
    - region "controlled":
      - switch "Auto-save"
      - text: Auto-save
      - paragraph: Save with ⌘S when you are ready.
  `)
  await expect(variant(page, "invalid")).toMatchAriaSnapshot(`
    - region "invalid":
      - switch "Automatic backups" [invalid]
      - text: Automatic backups
      - alert: Turn on backups to publish this workspace.
  `)
})

// A legend shows as text "": Playwright writes text that repeats its group's name that
// way (Chromium's own tree holds it, checked over CDP for Checkbox).
test("the tree of disabled, read-only and a group of switches", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - switch "Audit log" [disabled]
      - text: Audit log
      - switch "Encryption at rest" [checked] [disabled]
      - text: Encryption at rest
  `)
  await expect(variant(page, "read-only")).toMatchAriaSnapshot(`
    - region "read-only":
      - switch "Two-factor authentication" [checked]
      - text: Two-factor authentication
      - paragraph: Required by your organization. An admin can turn it off.
  `)
  await expect(variant(page, "group")).toMatchAriaSnapshot(`
    - region "group":
      - group "Alerts":
        - text: ""
        - switch "Email" [checked]
        - text: Email
        - switch "Push"
        - text: Push
  `)
})
