import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Menubar's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/menubar/kitchen-sink"

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

const faded = (page: Page) => page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {}))))

// Base UI's focus guards (an aria-hidden span with tabindex 0 at each side of an open
// menu) pass focus on the moment Tab reaches one, so a reader never stops on them.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with each bar's first menu open and an item lit · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "Escape closes each menu")
    test.slow()
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const variant of await page.locator("section[data-variant]").all()) {
      const trigger = variant.locator('[role=menubar] [data-menubar-trigger]:not([aria-disabled="true"])').first()
      if (!(await trigger.count())) continue
      await trigger.scrollIntoViewIfNeeded()
      await trigger.focus()
      // The arrow opens the menu on its first item, so the lit row's colours are checked too.
      await page.keyboard.press((await variant.getAttribute("data-variant")) === "vertical" ? "Enter" : "ArrowDown")
      await expect(page.getByRole("menu")).toBeVisible()
      await faded(page)
      expect(await axe(page), `${await variant.getAttribute("data-variant")} open`).toEqual([])
      await page.keyboard.press("Escape")
      await expect(page.getByRole("menu")).toHaveCount(0)
    }
  })

  test(`has no axe violations with a submenu open · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "arrow keys")
    await openIn(page, theme)
    const bar = page.getByRole("menubar", { name: "Document" })
    await bar.getByRole("menuitem", { name: "File" }).click()
    await page.getByRole("menuitem", { name: "Share" }).focus()
    await page.keyboard.press("ArrowRight")
    await expect(page.getByRole("menu")).toHaveCount(2)
    await faded(page)
    expect(await axe(page), "submenu").toEqual([])
  })
}

test("the tree of a bar at rest and with a menu open", async ({ page }) => {
  await page.goto(sink)
  const bar = page.getByRole("menubar", { name: "Document" })
  await expect(bar).toMatchAriaSnapshot(`
    - menubar "Document":
      - menuitem "File"
      - menuitem "Edit"
      - menuitem "View"
  `)
  await bar.getByRole("menuitem", { name: "File" }).click()
  await expect(page.getByRole("menu")).toMatchAriaSnapshot(`
    - menu "File":
      - menuitem "New tab"
      - menuitem "New window"
      - menuitem "New private window" [disabled]
      - separator
      - menuitem "Share"
      - separator
      - menuitem "Print"
  `)
})

test("the tree of check items, radio items and a bar with a menu turned off", async ({ page }) => {
  await page.goto(sink)
  await page.getByRole("menubar", { name: "Browser" }).getByRole("menuitem", { name: "View" }).click()
  await expect(page.getByRole("menu")).toMatchAriaSnapshot(`
    - menu "View":
      - menuitemcheckbox "Show the bookmarks bar" [checked]
      - menuitemcheckbox "Show full addresses"
      - separator
      - menuitem "Reload"
  `)
  await page.keyboard.press("Escape")
  await expect(page.getByRole("menu")).toHaveCount(0)
  await page.getByRole("menubar", { name: "Window" }).getByRole("menuitem", { name: "Profiles" }).click()
  await expect(page.getByRole("menu")).toMatchAriaSnapshot(`
    - menu "Profiles":
      - group "Use as":
        - menuitemradio "Personal"
        - menuitemradio "Work" [checked]
        - menuitemradio "Guest"
      - separator
      - menuitem "Edit profiles"
  `)
  await page.keyboard.press("Escape")
  await expect(page.getByRole("menu")).toHaveCount(0)
  await expect(page.getByRole("menubar", { name: "One menu off" })).toMatchAriaSnapshot(`
    - menubar "One menu off":
      - menuitem "File"
      - menuitem "Edit" [disabled]
      - menuitem "View"
  `)
  await expect(page.getByRole("menubar", { name: "Vertical" })).toMatchAriaSnapshot(`
    - menubar "Vertical":
      - menuitem "File"
      - menuitem "Edit"
      - menuitem "View"
  `)
})
