import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { hydrated } from "./helpers"

// Radio Group's accessibility in a real browser: axe in each state and both themes
// (with real colours, so contrast is checked too), and ARIA snapshots of the tree a
// screen reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/radio-group/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
  // Base UI names each control from its label once React has hydrated; the server's
  // HTML has no name on it yet. The checks are of the loaded page.
  await hydrated(page.getByRole("radio").first())
}

async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, with the last radio of each group picked, and with a disabled one's tooltip open · ${theme}`, async ({ page, isMobile }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const group of await page.getByRole("radiogroup").all()) {
      const last = group.locator('[data-slot=radio-group-item]:not([aria-disabled="true"])').last()
      if ((await group.getAttribute("aria-readonly")) !== "true" && (await last.count())) await last.click()
    }
    expect(await axe(page)).toEqual([])
    test.skip(isMobile, "tooltips open on hover and focus")
    await page.getByRole("radio", { name: "Asia (Tokyo)" }).hover()
    const tip = page.getByRole("tooltip")
    await expect(tip).toBeVisible()
    // axe reads contrast through the fade, so wait for it to end.
    await expect.poll(() => tip.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    expect(await axe(page)).toEqual([])
  })
}

// A legend shows as text "": Playwright writes text that repeats its group's name that
// way (Chromium's own tree holds it, checked over CDP for Checkbox).
test("the tree of a group, one picked with the arrows, descriptions and an invalid group", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - radiogroup "Delivery":
        - text: ""
        - radio "Standard" [checked]
        - text: Standard
        - radio "Express"
        - text: Express
        - radio "Overnight"
        - text: Overnight
  `)
  await variant(page, "demo").getByRole("radio", { name: "Standard" }).focus()
  await page.keyboard.press("ArrowDown")
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - radiogroup "Delivery":
        - text: ""
        - radio "Standard"
        - text: Standard
        - radio "Express" [checked]
        - text: Express
        - radio "Overnight"
        - text: Overnight
  `)
  await expect(variant(page, "descriptions")).toMatchAriaSnapshot(`
    - region "descriptions":
      - radiogroup "Plan":
        - text: ""
        - radio "Hobby"
        - text: Hobby
        - paragraph: Free for personal projects, one seat.
        - radio "Pro" [checked]
        - text: Pro
        - paragraph: Unlimited projects and up to ten seats, billed monthly.
  `)
  await expect(variant(page, "invalid")).toMatchAriaSnapshot(`
    - region "invalid":
      - radiogroup "Contact me by" [invalid]:
        - text: ""
        - radio "Email"
        - text: Email
        - radio "Phone"
        - text: Phone
      - alert: Choose how we should reach you.
  `)
})

test("the tree of disabled, read-only, a disabled group and sibling labels", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - radiogroup "Region":
        - text: ""
        - radio "Europe (Frankfurt)" [checked]
        - text: Europe (Frankfurt)
        - radio "United States (Virginia)"
        - text: United States (Virginia)
        - radio "Asia (Tokyo)" [disabled]
        - text: Asia (Tokyo)
  `)
  await expect(variant(page, "read-only")).toMatchAriaSnapshot(`
    - region "read-only":
      - radiogroup "Billing":
        - text: ""
        - radio "Monthly"
        - text: Monthly
        - radio "Yearly" [checked]
        - text: Yearly
      - paragraph: Set by your organization. Ask an admin to change it.
  `)
  await expect(variant(page, "disabled group")).toMatchAriaSnapshot(`
    - region "disabled group":
      - radiogroup "Seats" [disabled]:
        - text: ""
        - radio "One" [checked] [disabled]
        - text: One
        - radio "Two" [disabled]
        - text: Two
  `)
  await expect(variant(page, "sibling labels")).toMatchAriaSnapshot(`
    - region "sibling labels":
      - radiogroup "Theme":
        - radio "Light theme" [checked]
        - text: Light theme
        - radio "Dark theme"
        - text: Dark theme
  `)
})
