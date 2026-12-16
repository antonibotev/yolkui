import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { pressMenuKey } from "./helpers"

// Context Menu's accessibility in a real browser: axe in each state and both themes
// (with real colours, so contrast is checked too: the first row lit, the last row lit,
// a disabled row), and ARIA snapshots of the tree a screen reader gets. The
// page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/context-menu/kitchen-sink"

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// Base UI's focus guards (an aria-hidden span with tabindex 0 at each side of the
// popup) pass focus on the moment Tab reaches one; Tab closes the menu (tested in
// tests/context-menu.test.tsx and e2e/context-menu.spec.ts). They are left out.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  // In Safari Base UI gives the guards role="button" for VoiceOver, and a submenu's guards
  // sit in its parent menu, so axe says the menu holds a child it may not. That finding
  // is dropped only when the guards are the menu's only such children.
  for (const v of violations.filter((v) => v.id === "aria-required-children")) {
    const ours = []
    for (const node of v.nodes) {
      const onlyGuards = await page.evaluate(
        (selector) => [...document.querySelector(selector)!.querySelectorAll(":scope > [role=button]")].every((el) => el.hasAttribute("data-base-ui-focus-guard")),
        node.target.join(" "),
      )
      if (!onlyGuards || !/\[role=button\]$/.test(node.failureSummary?.trim() ?? "")) ours.push(node)
    }
    v.nodes = ours
  }
  return violations.filter((v) => v.nodes.length).map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

async function settled(page: Page) {
  for (const menu of await page.getByRole("menu").all()) await expect.poll(() => menu.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
}

const targetOf = (page: Page, variant: string) =>
  page.locator(`[data-variant="${variant}"]`).locator('[data-slot=context-menu-trigger][tabindex="0"], [data-slot=context-menu-trigger] button').first()

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with each variant's menu open, its first and last rows lit · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "the Menu key")
    test.slow()
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const name of ["demo", "list", "controlled", "links", "disabled submenu"]) {
      await targetOf(page, name).focus()
      await pressMenuKey(page)
      await expect(page.getByRole("menu")).toBeVisible()
      await settled(page)
      expect(await axe(page), `${name} open`).toEqual([])
      await page.keyboard.press("End")
      expect(await axe(page), `${name} last row lit`).toEqual([])
      await page.keyboard.press("Escape")
      await expect(page.getByRole("menu")).toHaveCount(0)
    }
  })

  test(`has no axe violations with a submenu open · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "the Menu key")
    await openIn(page, theme)
    await targetOf(page, "demo").focus()
    await pressMenuKey(page)
    await page.getByRole("menuitem", { name: "More tools" }).focus()
    await page.keyboard.press("ArrowRight")
    await expect(page.getByRole("menu")).toHaveCount(2)
    await settled(page)
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of the demo's area and menu, and of a submenu", async ({ page, isMobile }) => {
  test.skip(isMobile, "the Menu key")
  await page.goto(sink)
  await expect(page.locator('[data-variant="demo"]')).toMatchAriaSnapshot(`
    - region "demo": Right-click here, or press and hold
  `)
  await targetOf(page, "demo").focus()
  await pressMenuKey(page)
  await expect(page.getByRole("menu", { name: "Page" })).toMatchAriaSnapshot(`
    - menu "Page":
      - menuitem "Back"
      - menuitem "Forward" [disabled]
      - menuitem "Reload"
      - menuitem "More tools"
      - separator
      - menuitemcheckbox "Show bookmarks bar" [checked]
      - menuitemcheckbox "Show full URLs"
      - separator
      - group "People":
        - menuitemradio "Ada Lovelace" [checked]
        - menuitemradio "Grace Hopper"
  `)
  await page.getByRole("menuitem", { name: "More tools" }).focus()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByRole("menu", { name: "More tools" })).toMatchAriaSnapshot(`
    - menu "More tools":
      - menuitem "Save page as…"
      - menuitem "Create shortcut…"
      - menuitem "Developer tools"
  `)
})

test("the tree of a list row's menu, a controlled one, and links", async ({ page, isMobile }) => {
  test.skip(isMobile, "the Menu key")
  await page.goto(sink)
  const open = async (variant: string, name: string) => {
    await expect(page.getByRole("menu")).toHaveCount(0)
    await targetOf(page, variant).focus()
    await pressMenuKey(page)
    return page.getByRole("menu", { name })
  }
  await expect(await open("list", "Q3 report.pdf")).toMatchAriaSnapshot(`
    - menu "Q3 report.pdf":
      - menuitem "Rename"
      - menuitem "Duplicate"
      - separator
      - menuitem "Delete"
  `)
  await page.keyboard.press("Escape")
  await expect(await open("controlled", "Canvas")).toMatchAriaSnapshot(`
    - menu "Canvas":
      - group "Show":
        - menuitemcheckbox "Grid" [checked]
      - separator
      - group "Zoom":
        - menuitemradio "Fit" [checked]
        - menuitemradio "Actual size"
  `)
  await page.keyboard.press("Escape")
  await expect(await open("links", "Guide")).toMatchAriaSnapshot(`
    - menu "Guide":
      - menuitem "Open installation"
      - menuitem "Open the CLI guide"
  `)
})
