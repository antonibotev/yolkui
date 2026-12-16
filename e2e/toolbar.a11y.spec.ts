import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Toolbar's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/toolbar/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// Base UI's focus guards (a hidden span with tabindex 0 at each side of an open menu's
// popup; on a touch screen the menu is modal and they sit beside its trigger, inside the
// toolbar) pass focus on the moment Tab reaches one, so focus never rests there. In
// Safari Base UI gives them role="button" for VoiceOver, and axe calls them unnamed
// buttons. They are Base UI's, as in every popup's spec, and left out.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, with every toggle switched, the menu open and the tooltip open · ${theme}`, async ({ page, isMobile }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const item of await page.locator('[role=toolbar] [aria-pressed]:not([aria-disabled="true"])').all()) await item.click()
    expect(await axe(page)).toEqual([])
    await page.getByRole("button", { name: "More formatting" }).click()
    const menu = page.getByRole("menu")
    await expect(menu).toBeVisible()
    await expect.poll(() => menu.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    expect(await axe(page)).toEqual([])
    await page.keyboard.press("Escape")
    test.skip(isMobile, "tooltips open on hover and focus")
    await variant(page, "disabled").getByRole("button", { name: "Rewrite" }).hover()
    const tip = page.getByRole("tooltip")
    await expect(tip).toBeVisible()
    await expect.poll(() => tip.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of a toolbar with groups, a vertical one, a disabled one and links", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - toolbar "Text formatting":
        - group "Style":
          - button "Bold" [pressed]
          - button "Italic"
          - button "Underline"
        - separator
        - group "Alignment":
          - button "Align left" [pressed]
          - button "Align center"
          - button "Align right"
        - separator
        - button "Insert link"
        - button "Comment"
  `)
  await expect(variant(page, "vertical")).toMatchAriaSnapshot(`
    - region "vertical":
      - toolbar "Canvas tools":
        - group "Tool":
          - button "Select" [pressed]
          - button "Hand"
          - button "Pencil"
          - button "Eraser"
        - separator
        - button "Undo"
  `)
  await expect(variant(page, "disabled toolbar")).toMatchAriaSnapshot(`
    - region "disabled toolbar":
      - toolbar "Read only" [disabled]:
        - group "Read-only alignment" [disabled]:
          - button "Read-only left" [disabled] [pressed]
          - button "Read-only right" [disabled]
        - button "Read-only comment" [disabled]
  `)
  await expect(variant(page, "links and groups")).toMatchAriaSnapshot(`
    - region "links and groups":
      - toolbar "Document":
        - group "History":
          - button "Undo"
          - button "Redo"
        - separator
        - link "Help":
          - /url: "#help"
  `)
})
