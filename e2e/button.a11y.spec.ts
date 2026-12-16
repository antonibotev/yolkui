import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Button's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/button/kitchen-sink"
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
  test(`has no axe violations as it loads, with a button focused and a disabled one's tooltip open · ${theme}`, async ({ page, isMobile }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    test.skip(isMobile, "tooltips open on hover and focus")
    await variant(page, "demo").getByRole("button", { name: "Save changes" }).focus()
    await variant(page, "disabled with a tooltip").getByRole("button").hover()
    const tip = page.getByRole("tooltip")
    await expect(tip).toBeVisible()
    // axe reads contrast through the fade, so wait for it to end.
    await expect.poll(() => tip.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of buttons, their states, a link that looks like one, and a form's", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - button "Cancel"
      - button "Save changes"
  `)
  await expect(variant(page, "states")).toMatchAriaSnapshot(`
    - region "states":
      - button "Save changes" [disabled]
      - button "Delete project" [disabled]
      - button "Add item" [disabled]
      - button "Delete 3 files"
      - button "Can’t publish yet" [disabled]
      - button "Disabled, still focusable" [disabled]
      - button "Invalid outline"
      - button "Invalid soft"
      - button "Invalid"
      - button "Full width — className, not a prop"
      - link "Link, not a button":
        - /url: "#installation"
  `)
  await expect(variant(page, "in a form")).toMatchAriaSnapshot(`
    - region "in a form":
      - button "Preview"
      - button "Send"
      - status: "0"
  `)
})
