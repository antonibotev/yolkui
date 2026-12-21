import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// Sheet's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/sheet/kitchen-sink"

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

/** The sheet has stopped fading in, so axe reads its colours at rest. */
async function settled(sheet: Locator) {
  await expect(sheet).toBeVisible()
  await sheet.page().evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {}))))
}

// Base UI's focus guards (an aria-hidden span with tabindex 0 at each side of the
// sheet) pass focus on the moment Tab reaches one; "keeps Tab and Shift+Tab inside
// the sheet" in sheet.spec.ts proves focus never rests there, so axe skips them.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with each variant's sheet open · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "Escape closes each sheet")
    test.slow()
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const variant of await page.locator("section[data-variant]").all()) {
      for (const trigger of await variant.locator('[aria-haspopup="dialog"]').all()) {
        await trigger.scrollIntoViewIfNeeded()
        await trigger.click()
        const dialog = page.getByRole("dialog")
        await settled(dialog)
        expect(await axe(page), `${await variant.getAttribute("data-variant")} › ${await trigger.innerText()} open`).toEqual([])
        await page.keyboard.press("Escape")
        await expect(dialog).toBeHidden()
      }
    }
  })

  test(`has no axe violations while an async close runs · ${theme}`, async ({ page }) => {
    await openIn(page, theme)
    await page.locator('[data-variant="async close"]').getByRole("button", { name: "Open saving" }).click()
    const sheet = page.getByRole("dialog", { name: "Saving" })
    await settled(sheet)
    const save = sheet.getByRole("button", { name: /Save/ })
    await save.click()
    await expect(save).toHaveAttribute("aria-busy", "true")
    // The work takes three seconds, so axe has read the sheet before it starts to fade out.
    expect(await axe(page), "saving").toEqual([])
    await expect(sheet).toBeHidden({ timeout: 10_000 })
  })
}

test("the tree of a closed and an open sheet", async ({ page }) => {
  await page.goto(sink)
  const demo = page.locator('[data-variant="demo"]')
  await expect(demo).toMatchAriaSnapshot(`
    - region "demo":
      - button "Edit profile"
  `)
  await demo.getByRole("button", { name: "Edit profile" }).click()
  await expect(page.getByRole("dialog")).toMatchAriaSnapshot(`
    - dialog "Edit profile":
      - heading "Edit profile" [level=2]
      - paragraph: Change the name and the username people see.
      - text: Name
      - textbox "Name": Maya Chen
      - text: Username
      - textbox "Username": maya.chen
      - button "Save changes"
      - button "Cancel"
      - button "Close"
  `)
})

test("the tree of a sheet with no × and of one named by aria-label", async ({ page }) => {
  await page.goto(sink)
  await page.locator('[data-variant="no close button"]').getByRole("button", { name: "Review terms" }).click()
  const terms = page.getByRole("dialog", { name: "Terms of service" })
  await expect(terms).toMatchAriaSnapshot(`
    - dialog "Terms of service":
      - heading "Terms of service" [level=2]
      - paragraph: Read them, then accept or decline to go on.
      - button "Accept"
      - button "Decline"
  `)
  await page.keyboard.press("Escape")
  await expect(terms).toBeHidden()
  await page.locator('[data-variant="aria-label"]').getByRole("button", { name: "Open image preview" }).click()
  await expect(page.getByRole("dialog")).toMatchAriaSnapshot(`
    - dialog "Image preview":
      - button "Close preview"
  `)
})
