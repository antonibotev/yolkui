import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Item's accessibility in a real browser: axe in both themes (with real colours, so
// contrast is checked too), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/item/kitchen-sink"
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
  await expect(variant(page, "group")).toMatchAriaSnapshot(`
    - region "group":
      - list "People you can invite":
        - listitem:
          - text: Ada Lovelace
          - paragraph: ada@example.com
          - button "Invite Ada Lovelace"
        - listitem:
          - text: Grace Hopper
          - paragraph: grace@example.com
          - button "Invite Grace Hopper"
        - listitem:
          - text: Alan Kay
          - paragraph: alan@example.com
          - button "Invite Alan Kay"
  `)
  await expect(variant(page, "link")).toMatchAriaSnapshot(`
    - region "link":
      - link "Visit the documentation Learn how to install and use each component.":
        - /url: "#"
        - text: ""
        - paragraph: Learn how to install and use each component.
      - link "Base UI (opens in a new tab) The primitives under every component.":
        - /url: https://base-ui.com
        - text: ""
        - paragraph: The primitives under every component.
  `)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - text: Two-factor authentication
      - paragraph: Confirm each sign-in with a code from your phone.
      - button "Turn on"
      - link "Your profile is verified":
        - /url: "#"
  `)
})
