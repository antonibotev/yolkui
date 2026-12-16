import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Alert Dialog's accessibility in a real browser: axe in each state and both themes
// (with real colours, so contrast is checked too, the media tiles' tones among them),
// and ARIA snapshots of the tree a screen reader gets. The page-structure rules are
// off: a fixture is not a page.

const sink = "/fixtures/alert-dialog/kitchen-sink"

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// Base UI's focus guards pass focus on the moment Tab reaches one; "keeps Tab and
// Shift+Tab on its two answers" in alert-dialog.spec.ts proves focus never rests there.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, with each variant's alert open, and while an action loads · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "Escape closes each alert")
    test.slow()
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const variant of await page.locator("section[data-variant]").all()) {
      const name = await variant.getAttribute("data-variant")
      if (name === "from a menu") {
        await variant.getByRole("button", { name: "Project actions" }).click()
        await page.getByRole("menuitem", { name: "Delete…" }).click()
      } else {
        await variant.locator('[aria-haspopup="dialog"]').first().click()
      }
      const alert = page.getByRole("alertdialog")
      await expect(alert).toBeVisible()
      await expect.poll(() => alert.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
      expect(await axe(page), `${name} open`).toEqual([])
      await page.keyboard.press("Escape")
      await expect(alert).toBeHidden()
    }

    await page.getByRole("button", { name: "Archive project" }).click()
    const loading = page.getByRole("alertdialog")
    await expect.poll(() => loading.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    const action = loading.getByRole("button", { name: /Archive/ })
    await action.click()
    await expect(action).toHaveAttribute("aria-busy", "true")
    expect(await axe(page), "loading").toEqual([])
  })
}

test("the tree of a closed and an open alert", async ({ page }) => {
  await page.goto(sink)
  const demo = page.locator('[data-variant="demo"]')
  await expect(demo).toMatchAriaSnapshot(`
    - region "demo":
      - button "Delete project"
  `)
  await demo.getByRole("button").click()
  await expect(page.getByRole("alertdialog")).toMatchAriaSnapshot(`
    - alertdialog "Delete “Yolk website”?":
      - heading "Delete “Yolk website”?" [level=2]
      - paragraph: Its pages and files are removed for everyone. This cannot be undone.
      - button "Cancel"
      - button "Delete project"
  `)
})

test("the tree of an alert with an icon, one named by aria-label, and one loading", async ({ page, isMobile }) => {
  test.skip(isMobile, "Escape")
  await page.goto(sink)
  await page.locator('[data-variant="media"]').getByRole("button").click()
  // The tile is hidden from readers: only the text and the answers.
  await expect(page.getByRole("alertdialog")).toMatchAriaSnapshot(`
    - alertdialog "Delete this chat?":
      - heading "Delete this chat?" [level=2]
      - paragraph: Its messages and files are removed for everyone in it. This cannot be undone.
      - button "Cancel"
      - button "Delete chat"
  `)
  await page.keyboard.press("Escape")
  await page.locator('[data-variant="aria-label"]').getByRole("button").click()
  await expect(page.getByRole("alertdialog")).toMatchAriaSnapshot(`
    - alertdialog "Sign out":
      - paragraph: Sign out of every device?
      - button "Stay signed in"
      - button "Sign out everywhere"
  `)
  await page.keyboard.press("Escape")
  await page.getByRole("button", { name: "Archive project" }).click()
  await page.getByRole("alertdialog").getByRole("button", { name: /Archive/ }).click()
  await expect(page.getByRole("alertdialog")).toMatchAriaSnapshot(`
    - alertdialog "Archive “Yolk website”?":
      - heading "Archive “Yolk website”?" [level=2]
      - paragraph: You can restore it from the archive.
      - button "Cancel"
      - button "Archive" [disabled]
  `)
})
