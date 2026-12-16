import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Tooltip's accessibility in a real browser: axe in both themes at rest and with each
// tooltip shown (with real colours, so the inverted fill and the shortcut's 70% are
// checked too), and ARIA snapshots of what a reader gets. The page-structure rules are
// off: a fixture is not a page.

const sink = "/fixtures/tooltip/kitchen-sink"

test.skip(({ isMobile }) => isMobile, "tooltips open on hover and focus, not on a tap")

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).disableRules(["region", "landmark-one-main", "page-has-heading-one"]).analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with each tooltip shown · ${theme}`, async ({ page }) => {
    test.slow()
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const variant of await page.locator("section[data-variant]").all()) {
      for (const trigger of await variant.getByRole("button").all()) {
        await trigger.focus()
        const tip = page.locator("[role=tooltip][data-open]")
        await expect(tip).toBeVisible()
        await expect.poll(() => tip.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
        expect(await axe(page), `${await variant.getAttribute("data-variant")} › ${await trigger.innerText()}`).toEqual([])
        await page.keyboard.press("Escape")
      }
    }
  })
}

test("the tree of triggers described, named and disabled", async ({ page }) => {
  await page.goto(sink)
  await expect(page.locator('[data-variant="demo"]')).toMatchAriaSnapshot(`
    - region "demo":
      - group "Text formatting":
        - button "Bold"
        - button "Italic"
        - button "Underline"
        - button "Link"
  `)
  await expect(page.locator('[data-variant="disabled"]')).toMatchAriaSnapshot(`
    - region "disabled":
      - button "Publish" [disabled]
  `)
  await expect(page.locator('[data-variant="shortcut"]')).toMatchAriaSnapshot(`
    - region "shortcut":
      - button "Save"
  `)
})

test("the tree of a shown tooltip, its shortcut beside the text", async ({ page }) => {
  await page.goto(sink)
  await page.locator('[data-variant="shortcut"]').getByRole("button").focus()
  await expect(page.locator("[role=tooltip][data-open]")).toMatchAriaSnapshot(`
    - tooltip "Save the draft⌘S"
  `)
})
