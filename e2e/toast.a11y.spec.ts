import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Toast's accessibility in a real browser: axe in both themes (real colours, so the
// status icons and the muted description are checked against the surface) with each
// variant's toasts showing, the stack collapsed and open, and an urgent toast; ARIA
// snapshots of the region and a toast. The page-structure rules are off: a fixture
// is not a page.

const sink = "/fixtures/toast/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`[data-variant="${name}"]`)
const toasts = (page: Page) => page.locator("[data-slot=toast]")

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// Base UI's focus guards around the region are left out, as in every popup's spec.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

// Each toast at full strength (or hidden past the limit), and its text at the
// strength its place in the stack asks for: hidden behind the newest, shown in front
// and while the stack is open. The "behind" mark lands a frame after a new toast.
async function settled(page: Page) {
  await page.waitForTimeout(50)
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("[data-slot=toast]")].every((item) => {
          const content = item.querySelector("[data-slot=toast-content]")!
          const hidden = item.hasAttribute("data-limited")
          const behind = content.hasAttribute("data-behind") && !item.hasAttribute("data-expanded")
          return getComputedStyle(item).opacity === (hidden ? "0" : "1") && getComputedStyle(content).opacity === (behind ? "0" : "1")
        }),
      ),
    )
    .toBe(true)
}

// A button of each variant, and the toast it shows.
const shows: [string, string, string][] = [
  ["demo", "Add to calendar", "Event created"],
  ["types", "Success", "Changes saved"],
  ["types", "Info", "New version available"],
  ["types", "Warning", "Storage almost full"],
  ["types", "Error", "Could not send the invite"],
  ["stay", "Show update notice", "New version available"],
  ["once", "Copy link", "Link copied"],
  ["position", "Show at the top", "Saved to Favorites"],
  ["urgent", "Fail a payment", "Payment failed"],
  ["long", "Show a long toast", "The export of the quarterly report to the shared drive has finished"],
  ["translated", "Show with own labels", "All set"],
]

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with each variant's toast showing, collapsed and open · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "hover opens the stack")
    test.slow()
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    for (const [name, button, title] of shows) {
      await page.mouse.move(0, 0)
      await variant(page, name).getByRole("button", { name: button, exact: true }).click()
      await expect(toasts(page).filter({ hasText: title }).first()).toBeAttached()
      await settled(page)
      expect(await axe(page), `${name} › ${button}`).toEqual([])
    }
    await toasts(page).first().hover()
    await expect(toasts(page).first()).toHaveAttribute("data-expanded")
    await settled(page)
    expect(await axe(page), "stack open").toEqual([])
  })

  test(`has no axe violations with a promise toast loading and done, and with focus on a toast · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page, theme)
    await variant(page, "promise").getByRole("button", { name: "Send invite" }).click()
    await expect(page.getByRole("dialog", { name: "Sending the invite…" })).toBeVisible()
    expect(await axe(page), "loading").toEqual([])
    await expect(page.getByRole("dialog", { name: "Invite sent" })).toBeVisible({ timeout: 5000 })
    await settled(page)
    expect(await axe(page), "done").toEqual([])
    await page.keyboard.press("F6")
    await page.keyboard.press("Tab")
    await expect(page.getByRole("dialog", { name: "Invite sent" })).toBeFocused()
    expect(await axe(page), "focused").toEqual([])
  })
}

test("the tree of the region with a toast that has an action, and of an urgent toast", async ({ page, isMobile }) => {
  test.skip(isMobile, "no keyboard on a phone")
  await page.goto(sink)
  await variant(page, "demo").getByRole("button", { name: "Add to calendar" }).click()
  await page.getByRole("dialog", { name: "Event created" }).hover()
  await expect(page.getByRole("region", { name: "Notifications", exact: true })).toMatchAriaSnapshot(`
    - region "Notifications":
      - dialog "Event created":
        - heading "Event created" [level=2]
        - paragraph: /Sunday, December 3 at 9:\\d+ AM/
        - button "Undo"
        - button "Close"
  `)
  await page.mouse.move(0, 0)
  await variant(page, "urgent").getByRole("button", { name: "Fail a payment" }).click()
  // Next.js's route announcer is an alert too.
  await expect(page.getByRole("alert").filter({ hasText: "Payment failed" })).toMatchAriaSnapshot(`
    - alert: Payment failed Your card was declined.
  `)
})
