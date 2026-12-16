import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Slider's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/slider/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// A disabled slider fades to 60%, its SliderValue with it. The value is an output, not
// the input, so axe cannot tell it belongs to an inactive control and holds it to
// 4.5:1; WCAG 1.4.3 exempts an inactive control's text. The thumb itself is a
// disabled input, which axe skips on its own.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-slot=slider][data-disabled] output")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with every enabled thumb moved to its end · ${theme}`, async ({ page, isMobile }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    test.skip(isMobile, "keyboard")
    for (const slider of await page.locator('[role=slider]:not([disabled]), input[type=range]:not([disabled])').all()) {
      await slider.focus()
      await page.keyboard.press("End")
    }
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of a slider, a range and words for values", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - group "Volume":
        - text: ""
        - status: /\\d+/
        - slider "Volume": /\\d+/
  `)
  await expect(variant(page, "range")).toMatchAriaSnapshot(`
    - region "range":
      - group "Price":
        - text: ""
        - status: /\\$\\d+ – \\$\\d+/
        - slider "Minimum price": /\\d+/
        - slider "Maximum price": /\\d+/
  `)
  await expect(variant(page, "mark labels")).toMatchAriaSnapshot(`
    - region "mark labels":
      - group "Text size":
        - text: ""
        - status: Medium
        - slider "Text size": "1"
  `)
})

test("the tree of a field with a disabled slider, a vertical pair and an invalid one", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "field")).toMatchAriaSnapshot(`
    - region "field":
      - group "Session timeout":
        - text: ""
        - status: /\\d+ min/
        - slider "Session timeout": /\\d+/
      - paragraph: Minutes of inactivity before you are signed out.
      - group "Backup frequency":
        - text: ""
        - status: every 6 h
        - slider "Backup frequency" [disabled]: "6"
      - paragraph: Set by your administrator.
  `)
  await expect(variant(page, "vertical")).toMatchAriaSnapshot(`
    - region "vertical":
      - group:
        - slider "Bass": /\\d+/
      - group:
        - slider "Treble": /\\d+/
  `)
  await expect(variant(page, "invalid")).toMatchAriaSnapshot(`
    - region "invalid":
      - group "Budget":
        - text: ""
        - status: /\\d+/
        - slider "Budget" [invalid]: /\\d+/
      - alert: /Keep it under \\d+\\./
  `)
})
