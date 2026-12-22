import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Textarea's accessibility in a real browser: axe in each state and both modes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/textarea/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, mode: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("mode", t), mode)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.mode === t, mode)
}

async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const mode of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with a field focused and filled · ${mode}`, async ({ page }) => {
    await openIn(page, mode)
    expect(await axe(page)).toEqual([])
    await variant(page, "rows").getByRole("textbox").fill("A first line.\nA second one.")
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of a field, its states and RTL", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - text: Notes
      - textbox "Notes": Ship the Input next, then Avatar and Card.
  `)
  await expect(variant(page, "states")).toMatchAriaSnapshot(`
    - region "states":
      - text: Message
      - textbox "Message" [invalid]: Hi
      - alert: /Write at least \\d+ characters\\./
      - text: Terms
      - textbox "Terms": You can cancel any time from Settings, Billing.
      - paragraph: Set by your administrator.
      - text: Notes
      - textbox "Notes" [disabled]: Notes are off for archived projects.
      - paragraph: Unarchive the project to edit its notes.
  `)
  await expect(variant(page, "rows")).toMatchAriaSnapshot(`
    - region "rows":
      - text: Release notes
      - textbox "Release notes":
        - /placeholder: What changed, and why it matters.
  `)
  await expect(variant(page, "rtl")).toMatchAriaSnapshot(`
    - region "rtl":
      - text: ملاحظات
      - textbox "ملاحظات": أرسل الإصدار غدًا.
  `)
})
