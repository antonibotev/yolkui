import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Popover's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/popover/kitchen-sink"

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// Base UI's focus guards (an aria-hidden span with tabindex 0 at each side of the
// popup) pass focus on the moment Tab reaches one; "Tab past the last control closes
// it" in popover.spec.ts proves focus never rests there, so they are left out.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with each variant's popover open · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "Escape closes each popover")
    test.slow()
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const variant of await page.locator("section[data-variant]").all()) {
      const trigger = variant.locator('[aria-haspopup="dialog"]:not([aria-disabled="true"])').first()
      if (!(await trigger.count())) continue
      await trigger.scrollIntoViewIfNeeded()
      await trigger.click()
      const dialog = page.getByRole("dialog")
      await expect(dialog).toBeVisible()
      await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
      const name = await variant.getAttribute("data-variant")
      expect(await axe(page), `${name} open`).toEqual([])
      await page.keyboard.press("Escape")
      await expect(dialog).toBeHidden()
    }
  })
}

test("the tree of a closed and an open popover", async ({ page }) => {
  await page.goto(sink)
  const demo = page.locator('[data-variant="demo"]')
  await expect(demo).toMatchAriaSnapshot(`
    - region "demo":
      - button "Dimensions"
  `)
  await demo.getByRole("button").click()
  await expect(page.getByRole("dialog")).toMatchAriaSnapshot(`
    - dialog "Dimensions":
      - heading "Dimensions" [level=2]
      - paragraph: Set the size of the layer.
      - text: Width
      - textbox "Width": /\\d+%/
      - text: Max. width
      - textbox "Max. width": 300px
      - text: Height
      - textbox "Height": 25px
  `)
})

test("the tree of one named by aria-label, a modal one with the page hidden, and a disabled trigger", async ({ page, isMobile }) => {
  test.skip(isMobile, "Escape")
  await page.goto(sink)
  await page.locator('[data-variant="aria-label"]').getByRole("button").click()
  await expect(page.getByRole("dialog")).toMatchAriaSnapshot(`
    - dialog "Pick a color":
      - button "Red"
      - button "Green"
      - button "Blue"
  `)
  await page.keyboard.press("Escape")
  await page.locator('[data-variant="modal"]').getByRole("button").click()
  await expect(page.getByRole("dialog")).toBeVisible()
  // While a modal popover is open the page behind is hidden from readers, all but the
  // trigger, which Base UI leaves in the tree saying it is expanded.
  await expect(page.locator("body")).toMatchAriaSnapshot(`
    - main:
      - region "modal":
        - button "Rename layer" [expanded]
    - status
    - region "Notifications"
    - dialog "Rename layer":
      - heading "Rename layer" [level=2]
      - textbox "Layer name": Background
      - button "Save"
  `)
  await page.keyboard.press("Escape")
  await expect(page.locator('[data-variant="disabled"]')).toMatchAriaSnapshot(`
    - region "disabled":
      - button "Share" [disabled]
  `)
})
