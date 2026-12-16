import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Accordion's accessibility in a real browser: axe in each state and both themes
// (with real colours, so contrast is checked too), and ARIA snapshots of the tree a
// screen reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/accordion/kitchen-sink"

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
  test(`has no axe violations as it loads, and with a closed section opened in each variant · ${theme}`, async ({ page }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const variant of await page.locator("[data-variant]").all()) {
      const closed = variant.locator('[data-slot=accordion-trigger][aria-expanded="false"]:not([aria-disabled="true"])').first()
      if (await closed.count()) await closed.click()
    }
    await page.waitForTimeout(200)
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of a closed and an open section", async ({ page }) => {
  await page.goto(sink)
  const demo = page.locator('[data-variant="demo"]')
  await expect(demo).toMatchAriaSnapshot(`
    - region "demo":
      - heading "How long does shipping take?" [level=3]:
        - button "How long does shipping take?" [expanded]
      - region "How long does shipping take?": Orders leave our warehouse the next working day and arrive in three to five working days.
      - heading "What is your return policy?" [level=3]:
        - button "What is your return policy?"
      - heading "How do I reach support?" [level=3]:
        - button "How do I reach support?"
  `)
  await demo.getByRole("button", { name: "What is your return policy?" }).click()
  await expect(demo).toMatchAriaSnapshot(`
    - region "demo":
      - heading "How long does shipping take?" [level=3]:
        - button "How long does shipping take?"
      - heading "What is your return policy?" [level=3]:
        - button "What is your return policy?" [expanded]
      - region "What is your return policy?": /Send anything back within \\d+ days of delivery, unused and in its box, for a full refund\\./
      - heading "How do I reach support?" [level=3]:
        - button "How do I reach support?"
  `)
})

test("the tree of a disabled section, a kept one and sections as groups", async ({ page }) => {
  await page.goto(sink)
  await expect(page.locator('[data-variant="disabled"]')).toMatchAriaSnapshot(`
    - region "disabled":
      - heading "Plan and billing" [level=3]:
        - button "Plan and billing"
      - heading "Single sign-on" [level=3]:
        - button "Single sign-on" [disabled]
      - heading "Export data" [level=3]:
        - button "Export data"
  `)
  await expect(page.locator('[data-variant="keep mounted"]')).toMatchAriaSnapshot(`
    - region "keep mounted":
      - heading "Kept, section one" [level=3]:
        - button "Kept, section one"
      - heading "Kept, section two" [level=3]:
        - button "Kept, section two"
      - heading "Kept, section three" [level=3]:
        - button "Kept, section three"
  `)
  await expect(page.locator('[data-variant="multiple, sections as groups"]')).toMatchAriaSnapshot(`
    - region "multiple, sections as groups":
      - heading "Grouped, section one" [level=3]:
        - button "Grouped, section one" [expanded]
      - group "Grouped, section one": The text of section one.
      - heading "Grouped, section two" [level=3]:
        - button "Grouped, section two" [expanded]
      - group "Grouped, section two": The text of section two.
      - heading "Grouped, section three" [level=3]:
        - button "Grouped, section three"
  `)
})
