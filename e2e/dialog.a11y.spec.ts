import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Dialog's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/dialog/kitchen-sink"

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// Base UI's focus guards (an aria-hidden span with tabindex 0 at each side of the
// dialog) pass focus on the moment Tab reaches one; "keeps Tab and Shift+Tab inside
// the dialog" in dialog.spec.ts proves focus never rests there, so they are left out.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with each variant's dialog open · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "Escape closes each dialog")
    test.slow()
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const variant of await page.locator("section[data-variant]").all()) {
      const trigger = variant.locator('[aria-haspopup="dialog"]').first()
      await trigger.scrollIntoViewIfNeeded()
      await trigger.click()
      const dialog = page.getByRole("dialog")
      await expect(dialog).toBeVisible()
      await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
      expect(await axe(page), `${await variant.getAttribute("data-variant")} open`).toEqual([])
      await page.keyboard.press("Escape")
      await expect(dialog).toBeHidden()
    }
  })

  test(`has no axe violations with an alert nested over a dialog, and while a save loads · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "Escape")
    await openIn(page, theme)
    await page.locator('[data-variant="confirm close"]').getByRole("button", { name: "Rename project" }).click()
    const dialog = page.getByRole("dialog", { name: "Rename project" })
    await dialog.getByRole("textbox", { name: "Name" }).fill("Yolk 2")
    await page.keyboard.press("Escape")
    await expect(page.getByRole("alertdialog")).toBeVisible()
    await page.waitForTimeout(200)
    expect(await axe(page), "nested").toEqual([])
    await page.getByRole("button", { name: "Discard" }).click()
    await expect(dialog).toBeHidden()

    await page.locator('[data-variant="loading"]').getByRole("button", { name: "Change email" }).click()
    const save = page.getByRole("dialog").getByRole("button", { name: /Save/ })
    await save.click()
    await expect(save).toHaveAttribute("aria-busy", "true")
    expect(await axe(page), "loading").toEqual([])
  })
}

test("the tree of a closed and an open dialog", async ({ page }) => {
  await page.goto(sink)
  const demo = page.locator('[data-variant="demo"]')
  await expect(demo).toMatchAriaSnapshot(`
    - region "demo":
      - button "Edit project"
  `)
  await demo.getByRole("button", { name: "Edit project" }).click()
  await expect(page.getByRole("dialog")).toMatchAriaSnapshot(`
    - dialog "Edit project":
      - heading "Edit project" [level=2]
      - paragraph: Your team sees the name in the sidebar.
      - text: Name
      - textbox "Name": Yolk website
      - text: Visibility
      - combobox "Visibility": My team
      - button "Cancel"
      - button "Save"
      - button "Close"
  `)
})

test("the tree of a dialog without the ×, one named by aria-label, and an alert nested over one", async ({ page, isMobile }) => {
  test.skip(isMobile, "Escape")
  await page.goto(sink)
  await page.locator('[data-variant="no close button"]').getByRole("button", { name: "Share" }).click()
  await expect(page.getByRole("dialog")).toMatchAriaSnapshot(`
    - dialog "Share link":
      - heading "Share link" [level=2]
      - paragraph: Anyone with the link can view this project.
      - text: Link
      - textbox "Link": https://yolkui.com/s/8f3k2
      - button "Copy link"
      - button "Close"
  `)
  await page.keyboard.press("Escape")
  await page.locator('[data-variant="aria-label"]').getByRole("button").click()
  await expect(page.getByRole("dialog")).toMatchAriaSnapshot(`
    - dialog "Image preview":
      - button "Close preview"
  `)
  await page.keyboard.press("Escape")
  await page.locator('[data-variant="confirm close"]').getByRole("button", { name: "Rename project" }).click()
  await page.getByRole("dialog").getByRole("textbox", { name: "Name" }).fill("Yolk 2")
  await page.keyboard.press("Escape")
  await expect(page.getByRole("alertdialog")).toBeVisible()
  // The dialog under it is hidden from readers while the alert is open: only the alert is in the tree.
  await expect(page.locator("body")).toMatchAriaSnapshot(`
    - status
    - region "Notifications"
    - alertdialog "Discard changes?":
      - heading "Discard changes?" [level=2]
      - paragraph: You changed the name. Your changes will be lost.
      - button "Keep editing"
      - button "Discard"
  `)
})

test("the tree of a dialog with Tabs: only the shown panel, the hidden ones kept out", async ({ page }) => {
  await page.goto(sink)
  await page.locator('[data-variant="tabs"]').getByRole("button", { name: "Settings" }).click()
  const dialog = page.getByRole("dialog", { name: "Settings" })
  await expect(dialog).toMatchAriaSnapshot(`
    - dialog "Settings":
      - heading "Settings" [level=2]
      - paragraph: Changes apply to every project.
      - tablist:
        - tab "Account" [selected]
        - tab "Notifications"
        - tab "Security"
      - tabpanel "Account":
        - text: Name
        - textbox "Name": Ada Lovelace
      - button "Cancel"
      - button "Save"
      - button "Close"
  `)
  await dialog.getByRole("tab", { name: "Notifications" }).click()
  await expect(dialog.getByRole("tabpanel", { name: "Notifications" })).toMatchAriaSnapshot(`
    - tabpanel "Notifications":
      - switch "Comments" [checked]
      - text: Comments
      - switch "Mentions" [checked]
      - text: Mentions
      - switch "Weekly digest"
      - text: Weekly digest
      - paragraph: A summary of the week, every Monday.
  `)
  await expect(dialog.getByRole("tabpanel")).toHaveCount(1)
})
