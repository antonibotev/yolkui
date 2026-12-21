import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Navigation Menu's accessibility in a real browser: axe in each state and both themes
// (with real colours, so contrast is checked too: at rest, each variant's panel open,
// a second level open, a link in the panel lit under the pointer), and ARIA snapshots
// of the tree a screen reader gets. The page-structure rules are off: a fixture is not
// a page.

const sink = "/fixtures/navigation-menu/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`[data-variant="${name}"]`)
const popup = (page: Page) => page.locator("[data-slot=navigation-menu-popup]")

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// Base UI's focus guards (an aria-hidden span with tabindex 0 at each side of the
// panel) pass focus on the moment Tab reaches one (Tab order tested in
// e2e/navigation-menu.spec.ts). They are left out.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

async function settled(page: Page) {
  for (const panel of await popup(page).all()) await expect.poll(() => panel.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
  // The content inside fades and slides on its own clock: wait for that too, or axe reads its text half way.
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {}))))
}

// The first trigger of each variant that has one.
const triggers: [string, string][] = [
  ["demo", "Product"],
  ["icons", "Resources"],
  ["router", "Get started"],
  ["vertical", "Projects"],
  ["rtl", "المنتج"],
  ["nested", "Handbook"],
  ["inline", "Product"],
  ["controlled", "Billing"],
  ["keep mounted", "About"],
  ["above, far", "Legal"],
]

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with each variant's panel open, its first link lit · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "the desktop row")
    test.slow()
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const [name, label] of triggers) {
      const trigger = variant(page, name).getByRole("button", { name: label, exact: true })
      await trigger.scrollIntoViewIfNeeded()
      await trigger.click()
      await expect(trigger).toHaveAttribute("aria-expanded", "true")
      await settled(page)
      expect(await axe(page), `${name} open`).toEqual([])
      await popup(page).first().getByRole("link").first().hover()
      expect(await axe(page), `${name} first link lit`).toEqual([])
      await page.keyboard.press("Escape")
      await expect(popup(page)).toHaveCount(0)
    }
  })

  test(`has no axe violations with a second level open, and with a disabled trigger's tooltip showing · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "the desktop row")
    await openIn(page, theme)
    await variant(page, "nested").getByRole("button", { name: "Handbook" }).click()
    await popup(page).first().getByRole("button", { name: "Styling" }).hover()
    await expect(popup(page)).toHaveCount(2)
    await settled(page)
    expect(await axe(page)).toEqual([])
    await page.mouse.move(0, 0)
    await page.keyboard.press("Escape")
    await variant(page, "disabled").getByRole("button", { name: "Reports" }).hover()
    await expect(page.getByRole("tooltip")).toBeVisible()
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of the demo's row and panel, and of a second level", async ({ page, isMobile }) => {
  test.skip(isMobile, "the desktop row")
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - navigation "Main":
        - list:
          - listitem:
            - button "Product"
          - listitem:
            - button "Solutions"
          - listitem:
            - link "Pricing":
              - /url: "#pricing"
          - listitem:
            - link "Docs":
              - /url: "#docs"
  `)
  await variant(page, "demo").getByRole("button", { name: "Product" }).click()
  await expect(page.getByRole("navigation", { name: "Product" })).toMatchAriaSnapshot(`
    - navigation "Product":
      - list:
        - listitem:
          - link "Analytics See who visits and what they do.":
            - /url: "#analytics"
        - listitem:
          - link "Automations Run the repeated work by itself.":
            - /url: "#automations"
        - listitem:
          - link "Integrations Connect the tools you already use.":
            - /url: "#integrations"
        - listitem:
          - link "Security Sign-in, roles and an audit log.":
            - /url: "#security"
  `)
  await page.keyboard.press("Escape")
  await variant(page, "nested").getByRole("button", { name: "Handbook" }).click()
  await popup(page).first().getByRole("button", { name: "Styling" }).hover()
  await expect(popup(page)).toHaveCount(2)
  await expect(page.getByRole("navigation", { name: "Styling" })).toMatchAriaSnapshot(`
    - navigation "Styling":
      - list:
        - listitem:
          - link "Tokens":
            - /url: "#tokens"
        - listitem:
          - link "Dark mode":
            - /url: "#dark-mode"
        - listitem:
          - link "Radius":
            - /url: "#radius"
  `)
})

test("the tree of the vertical, disabled and inline variants", async ({ page, isMobile }) => {
  test.skip(isMobile, "the desktop row")
  await page.goto(sink)
  await expect(variant(page, "vertical")).toMatchAriaSnapshot(`
    - region "vertical":
      - navigation "Sidebar":
        - list:
          - listitem:
            - link "Overview":
              - /url: "#overview"
          - listitem:
            - button "Projects"
          - listitem:
            - button "Team"
  `)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - navigation "Workspace":
        - list:
          - listitem:
            - link "Projects":
              - /url: "#projects"
          - listitem:
            - button "Reports" [disabled]
          - listitem:
            - link "Settings":
              - /url: "#settings"
  `)
  await variant(page, "inline").getByRole("button", { name: "Product" }).click()
  await expect(page.getByRole("navigation", { name: "Product" })).toMatchAriaSnapshot(`
    - navigation "Product":
      - list:
        - listitem:
          - button "Developers" [expanded]
          - list:
            - listitem:
              - link "API reference Every endpoint, with examples.":
                - /url: "#api-reference"
            - listitem:
              - link "Docs Guides to build your first project.":
                - /url: "#guides-inline"
            - listitem:
              - link "Changelog What shipped this week.":
                - /url: "#changelog-inline"
        - listitem:
          - button "Design systems"
        - listitem:
          - button "Startups"
  `)
})
