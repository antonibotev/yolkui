import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// Drawer's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/drawer/kitchen-sink"

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

/** The drawer has stopped sliding, so axe reads its colours at rest. */
async function settled(drawer: Locator) {
  await expect(drawer).toBeVisible()
  await drawer.page().evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {}))))
}

// Base UI's focus guards (an aria-hidden span with tabindex 0 at each side of the
// drawer) pass focus on the moment Tab reaches one; "keeps Tab and Shift+Tab inside
// the drawer" in drawer.spec.ts proves focus never rests there, so they are left out.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with each variant's drawer open · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "Escape closes each drawer")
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

  test(`has no axe violations with a drawer nested over another, and at each snap point · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "Escape")
    await openIn(page, theme)
    await page.locator('[data-variant="nested"]').getByRole("button", { name: "Edit profile" }).click()
    await settled(page.getByRole("dialog", { name: "Edit profile" }))
    await page.getByRole("button", { name: "Delete account" }).click()
    const front = page.getByRole("dialog", { name: "Delete your account?" })
    await settled(front)
    expect(await axe(page), "nested").toEqual([])
    await page.keyboard.press("Escape")
    await expect(front).toBeHidden()
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toBeHidden()

    await page.locator('[data-variant="snap points"]').getByRole("button", { name: "Show the route" }).click()
    const route = page.getByRole("dialog", { name: "Route to the office" })
    await settled(route)
    await route.getByRole("button", { name: "Show every step" }).click()
    await expect(route.getByRole("button", { name: "Show less" })).toBeVisible()
    await settled(route)
    expect(await axe(page), "full height").toEqual([])
  })
}

test("the tree of a closed and an open drawer", async ({ page }) => {
  await page.goto(sink)
  const demo = page.locator('[data-variant="demo"]')
  await expect(demo).toMatchAriaSnapshot(`
    - region "demo":
      - button "Set a goal"
  `)
  await demo.getByRole("button", { name: "Set a goal" }).click()
  await expect(page.getByRole("dialog")).toMatchAriaSnapshot(`
    - dialog "Move goal":
      - heading "Move goal" [level=2]
      - paragraph: Set your daily activity goal.
      - button /Lower the goal by \\d+/
      - text: /\\d+ Calories a day/
      - button /Raise the goal by \\d+/
      - button "Save"
      - button "Cancel"
  `)
})

test("the tree of a drawer nested over another: only the front one is in it", async ({ page }) => {
  await page.goto(sink)
  await page.locator('[data-variant="nested"]').getByRole("button", { name: "Edit profile" }).click()
  await page.getByRole("button", { name: "Delete account" }).click()
  await expect(page.getByRole("dialog", { name: "Delete your account?" })).toBeVisible()
  await expect(page.locator("body")).toMatchAriaSnapshot(`
    - status
    - region "Notifications"
    - dialog "Delete your account?":
      - heading "Delete your account?" [level=2]
      - paragraph: Your projects and files go with it. You cannot undo this.
      - button "Delete account"
      - button "Keep it"
  `)
})

test("the tree of a drawer that leaves the page usable: the page is still in it", async ({ page }) => {
  await page.goto(sink)
  await page.locator('[data-variant="non-modal"]').getByRole("button", { name: "Open the inspector" }).click()
  await expect(page.getByRole("dialog", { name: "Inspector" })).toMatchAriaSnapshot(`
    - dialog "Inspector":
      - heading "Inspector" [level=2]
      - paragraph: The page behind stays usable. Select something on it to see its details here.
      - button "Close"
  `)
  await expect(page.locator('[data-variant="demo"]').getByRole("button", { name: "Set a goal" })).toBeVisible()
})
