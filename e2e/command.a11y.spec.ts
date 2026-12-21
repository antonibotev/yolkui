import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { hydrated } from "./helpers"

// Command's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/command/kitchen-sink"

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
  await hydrated(page.getByRole("combobox").first())
}

// Base UI's focus guards around a dialog pass focus on the moment Tab reaches one,
// so a reader never stops on them.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations at rest, while searching, with nothing found, and in an open palette · ${theme}`, async ({ page }) => {
    test.slow()
    await openIn(page, theme)
    expect(await axe(page), "at rest").toEqual([])
    const demo = page.locator('[data-variant="demo"]')
    await demo.getByRole("combobox").fill("set")
    await expect(demo.getByRole("option")).toHaveCount(1)
    expect(await axe(page), "searching").toEqual([])
    await demo.getByRole("combobox").fill("zzz")
    await expect(demo.locator("[data-slot=command-empty]")).toBeVisible()
    expect(await axe(page), "nothing found").toEqual([])
    await demo.getByRole("combobox").fill("")
    for (const name of ["dialog", "dialog with close"]) {
      await page.locator(`[data-variant="${name}"]`).getByRole("button", { name: /^Open/ }).click()
      const dialog = page.getByRole("dialog")
      await expect(dialog).toBeVisible()
      await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
      expect(await axe(page), `${name} open`).toEqual([])
      await dialog.getByRole("combobox").fill("zzz")
      await expect(dialog.locator("[data-slot=command-empty]")).toBeVisible()
      expect(await axe(page), `${name}, nothing found`).toEqual([])
      await page.mouse.click(5, 5)
      await expect(dialog).toBeHidden()
    }
  })
}

test("the tree of a list at rest, while searching and with nothing found", async ({ page }) => {
  await page.goto(sink)
  const demo = page.locator('[data-variant="demo"]')
  await hydrated(demo.getByRole("combobox"))
  await expect(demo).toMatchAriaSnapshot(`
    - region "demo":
      - combobox "Commands" [expanded]
      - listbox "Commands":
        - group "Suggestions":
          - option "Calendar"
          - option "Search emoji"
          - option "Calculator" [disabled]
        - group "Settings":
          - option "Profile ⌘P"
          - option "Billing ⌘B"
          - option "Settings ⌘,"
      - status: Nothing run yet.
  `)
  await demo.getByRole("combobox").fill("set")
  await expect(demo).toMatchAriaSnapshot(`
    - region "demo":
      - combobox "Commands" [expanded]: set
      - listbox "Commands":
        - group "Settings":
          - option "Settings ⌘,"
      - status: Nothing run yet.
  `)
  await demo.getByRole("combobox").fill("zzz")
  await expect(demo).toMatchAriaSnapshot(`
    - region "demo":
      - combobox "Commands" [expanded]: zzz
      - status: No command found.
      - listbox "Commands"
      - status: Nothing run yet.
  `)
})

test("the tree of the current choice, an open palette and a right-to-left list", async ({ page }) => {
  await page.goto(sink)
  await hydrated(page.getByRole("combobox").first())
  await expect(page.locator('[data-variant="checked"]')).toMatchAriaSnapshot(`
    - region "checked":
      - combobox "Time zone" [expanded]
      - listbox "Time zone":
        - group:
          - option "Berlin (CET)"
          - option "Chicago (CST)"
          - option "London (GMT)" [selected]
          - option "Los Angeles (PST)"
          - option "New York (EST)"
          - option "Singapore (SGT)"
          - option "Tokyo (JST)"
  `)
  await expect(page.locator('[data-variant="right to left"]')).toMatchAriaSnapshot(`
    - region "right to left":
      - combobox "الأوامر" [expanded]
      - listbox "الأوامر":
        - group "اقتراحات":
          - option "التقويم"
          - option "الملف الشخصي ⌘P"
          - option "الإعدادات ⌘,"
  `)
  await page.locator('[data-variant="dialog"]').getByRole("button", { name: /^Open/ }).click()
  await expect(page.getByRole("dialog")).toMatchAriaSnapshot(`
    - dialog "Command palette":
      - heading "Command palette" [level=2]
      - paragraph: Search for a command to run.
      - combobox "Commands" [expanded]
      - listbox "Commands":
        - group "Go to":
          - option "Dashboard"
          - option "Documents"
        - group "Theme":
          - option "Light theme"
          - option "Dark theme"
  `)
})
