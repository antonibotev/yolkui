import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, hoverItem, hydrated, resolveColor } from "./helpers"

// Dropdown Menu in a real browser, what jsdom cannot do or measure: where the menu and
// a submenu open and how they line up, row heights and radii, the highlight under the
// pointer, flipping and scrolling at the screen's edge, a menu in a Dialog, focus as
// the browser moves it, RTL, forced colors, dark and 320px. The rest of its list is in
// tests/dropdown-menu.test.tsx.

const box = async (locator: Locator) => (await locator.boundingBox())!

async function openFixture(page: Page) {
  await page.goto("/fixtures/dropdown-menu")
  await page.locator("main").waitFor()
}

/** Opens a menu by its trigger's name and waits for the 150ms opening to finish. */
async function openMenu(page: Page, trigger: string) {
  const button = page.getByRole("button", { name: trigger, exact: true })
  await button.scrollIntoViewIfNeeded()
  await button.click()
  const menu = page.getByRole("menu", { name: trigger })
  await expect(menu).toBeVisible()
  await expect.poll(() => css(menu, "opacity")).toBe("1")
  await expect.poll(() => css(menu, "scale")).toMatch(/^(none|1)$/)
  return menu
}

test.describe("Dropdown Menu", () => {
  test("opens 6 below its trigger, start-aligned, at least as wide as it and 160, rounded 8 with rows 32 rounded 4", async ({ page }) => {
    await openFixture(page)
    const trigger = await box(page.getByRole("button", { name: "Options" }))
    const menu = await openMenu(page, "Options")
    const b = await box(menu)
    expect(Math.round(b.y - (trigger.y + trigger.height))).toBe(6)
    expect(Math.abs(b.x - trigger.x)).toBeLessThanOrEqual(1)
    expect(b.width).toBeGreaterThanOrEqual(Math.max(160, trigger.width) - 0.5)
    expect(await css(menu, "border-top-left-radius")).toBe("8px")
    expect(await css(menu, "padding-top")).toBe("4px")
    const row = menu.getByRole("menuitem", { name: "Rename" })
    expect((await box(row)).height).toBe(32)
    expect(await css(row, "border-top-left-radius")).toBe("4px")
  })

  test("with align=\"end\" lines up with the trigger's end edge", async ({ page }) => {
    await openFixture(page)
    const trigger = await box(page.getByRole("button", { name: "More formatting" }))
    const b = await box(await openMenu(page, "More formatting"))
    expect(Math.abs(b.x + b.width - (trigger.x + trigger.width))).toBeLessThanOrEqual(1)
  })

  test("opens a submenu beside its row, touching the menu's edge, its first item level with the row", async ({ page, isMobile }) => {
    test.skip(isMobile, "no room beside the menu on a phone; it flips")
    await openFixture(page)
    const menu = await openMenu(page, "Options")
    const row = menu.getByRole("menuitem", { name: "Move to" })
    await row.focus()
    await page.keyboard.press("ArrowRight")
    const sub = page.getByRole("menu", { name: "Move to" })
    await expect(sub).toBeVisible()
    await expect.poll(() => css(sub, "opacity")).toBe("1")
    const [m, r, s, first] = await Promise.all([box(menu), box(row), box(sub), box(sub.getByRole("menuitem").first())])
    expect(s.x - (m.x + m.width)).toBeCloseTo(0, 0)
    expect(Math.abs(first.y - r.y)).toBeLessThanOrEqual(1)
  })

  test("opens a submenu on hover and keeps it open while the pointer moves into it", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on a phone")
    await openFixture(page)
    const menu = await openMenu(page, "Options")
    await menu.getByRole("menuitem", { name: "Move to" }).hover()
    const sub = page.getByRole("menu", { name: "Move to" })
    await expect(sub).toBeVisible()
    await hoverItem(sub.getByRole("menuitem", { name: "Archive" }))
    await expect(sub).toBeVisible()
    await expect(sub.getByRole("menuitem", { name: "Archive" })).toHaveAttribute("data-highlighted", "")
  })

  test("lights the item under the pointer with --accent, a destructive one keeping its red text", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on a phone")
    await openFixture(page)
    const menu = await openMenu(page, "Options")
    const remove = menu.getByRole("menuitem", { name: "Delete project" })
    const resting = await css(remove, "color")
    await hoverItem(remove)
    await expect(remove).toHaveAttribute("data-highlighted", "")
    const accent = await menu.evaluate((el) => {
      const probe = document.createElement("div")
      probe.style.backgroundColor = "var(--accent)"
      el.append(probe)
      const out = getComputedStyle(probe).backgroundColor
      probe.remove()
      return out
    })
    expect(await css(remove, "background-color")).toBe(accent)
    expect(await css(remove, "color")).toBe(resting)
    expect(await css(remove, "color")).toBe(await resolveColor(page, "var(--destructive)"))
  })

  test("closes on a click outside", async ({ page }) => {
    await openFixture(page)
    await openMenu(page, "Options")
    await page.mouse.click(5, 5)
    await expect(page.getByRole("menu")).toBeHidden()
  })

  test("flips above when there is no room below", async ({ page }) => {
    await openFixture(page)
    const trigger = page.getByRole("button", { name: "At the bottom" })
    await trigger.scrollIntoViewIfNeeded()
    const t = await box(trigger)
    const menu = await openMenu(page, "At the bottom")
    const b = await box(menu)
    if (t.y + t.height + 6 + b.height > page.viewportSize()!.height - 8) {
      expect(Math.round(t.y - (b.y + b.height))).toBe(6)
      await expect(menu).toHaveAttribute("data-side", "top")
    }
    expect(b.y).toBeGreaterThanOrEqual(0)
  })

  test("a long menu stays on screen and scrolls inside, never the page", async ({ page, isMobile }) => {
    await openFixture(page)
    const menu = await openMenu(page, "Long menu")
    const b = await box(menu)
    const viewport = page.viewportSize()!
    expect(b.y).toBeGreaterThanOrEqual(0)
    expect(b.y + b.height).toBeLessThanOrEqual(viewport.height)
    expect(await menu.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
    if (isMobile) return
    await page.keyboard.press("End")
    await expect(menu.getByRole("menuitem", { name: "Project 60" })).toBeInViewport()
    expect(await menu.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  })

  test("moves focus onto each item, which shows by its fill, never an outline; the trigger's outline is 2px", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    await openFixture(page)
    const trigger = page.getByRole("button", { name: "Options" })
    await trigger.focus()
    expect(await css(trigger, "outline-width")).toBe("2px")
    await page.keyboard.press("Enter")
    const rename = page.getByRole("menuitem", { name: "Rename" })
    await expect(rename).toBeFocused()
    await page.keyboard.press("ArrowDown")
    const duplicate = page.getByRole("menuitem", { name: "Duplicate" })
    await expect(duplicate).toBeFocused()
    expect(await css(duplicate, "outline-style")).toBe("none")
    expect(await css(duplicate, "background-color")).not.toBe(await css(rename, "background-color"))
    await page.keyboard.press("Escape")
    await expect(trigger).toBeFocused()
  })

  test("a disabled trigger is reached by Tab, opens nothing, and its Tooltip says why", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openFixture(page)
    const share = page.getByRole("button", { name: "Share", description: "Only owners can share" })
    await expect(share).toHaveAttribute("aria-disabled", "true")
    await share.click({ force: true })
    await expect(page.getByRole("menu")).toBeHidden()
    await page.mouse.move(0, 0)
    await share.focus()
    await page.keyboard.press("Enter")
    await expect(page.getByRole("menu")).toBeHidden()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(share).toBeFocused()
    await expect(page.getByRole("tooltip")).toHaveText("Only owners can share")
  })

  test("in a Dialog the menu opens above it, the first Escape closes only the menu, the second the dialog", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openFixture(page)
    await page.getByRole("button", { name: "Edit project" }).click()
    const dialog = page.getByRole("dialog", { name: "Edit project" })
    await expect(dialog).toBeVisible()
    const trigger = dialog.getByRole("button", { name: "Status" })
    await trigger.focus()
    await page.keyboard.press("Enter")
    const item = page.getByRole("menuitem", { name: "Active" })
    await expect(item).toBeFocused()
    const onTop = await item.evaluate((el) => {
      const r = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
    })
    expect(onTop, "the menu is on top of the dialog").toBe(true)
    await page.keyboard.press("Escape")
    await expect(page.getByRole("menu")).toBeHidden()
    await expect(dialog).toBeVisible()
    await expect(trigger).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
  })

  test("in an RTL box lines up with the trigger's right edge, and the submenu opens to its left with a mirrored chevron", async ({ page, isMobile }) => {
    await openFixture(page)
    const trigger = await box(page.getByRole("button", { name: "خيارات" }))
    const menu = await openMenu(page, "خيارات")
    const b = await box(menu)
    if (trigger.x + trigger.width - b.width >= 8) expect(Math.abs(b.x + b.width - (trigger.x + trigger.width))).toBeLessThanOrEqual(1)
    const row = menu.getByRole("menuitem", { name: "نقل إلى" })
    expect(await row.locator("span:has(> svg)").evaluate((el) => getComputedStyle(el).scale)).toBe("-1 1")
    if (isMobile) return
    await row.focus()
    await page.keyboard.press("ArrowLeft")
    const sub = page.getByRole("menu", { name: "نقل إلى" })
    await expect(sub).toBeVisible()
    await expect.poll(() => css(sub, "opacity")).toBe("1")
    const s = await box(sub)
    expect(b.x - (s.x + s.width)).toBeCloseTo(0, 0)
  })

  test("at 320px the menu stays inside the screen with 8 to spare", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openFixture(page)
    const b = await box(await openMenu(page, "Options"))
    expect(b.x).toBeGreaterThanOrEqual(8)
    expect(b.x + b.width).toBeLessThanOrEqual(312)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })

  test("in forced colors the menu has a visible edge and the highlighted item Highlight", async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    test.skip(isMobile, "keyboard focus")
    await page.emulateMedia({ forcedColors: "active" })
    await openFixture(page)
    await page.getByRole("button", { name: "Options" }).focus()
    await page.keyboard.press("Enter")
    const menu = page.getByRole("menu", { name: "Options" })
    await expect(menu).toBeVisible()
    expect(await css(menu, "border-top-style")).toBe("solid")
    expect(await css(menu, "border-top-width")).toBe("1px")
    const lit = menu.getByRole("menuitem", { name: "Rename" })
    await expect(lit).toBeFocused()
    expect(await css(lit, "background-color")).toBe(await resolveColor(page, "Highlight"))
  })

  test("in forced colors the highlighted item's icon and shortcut take HighlightText", async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    test.skip(isMobile, "keyboard focus")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto("/fixtures/dropdown-menu/kitchen-sink")
    const trigger = page.locator('[data-variant="demo"]').getByRole("button", { name: "Options" })
    await hydrated(trigger)
    await trigger.focus()
    await page.keyboard.press("Enter")
    const lit = page.getByRole("menuitem").first()
    await expect(lit).toBeFocused()
    const text = await resolveColor(page, "HighlightText")
    expect(await css(lit.locator("svg").first(), "color")).toBe(text)
    expect(await css(lit.locator("[data-slot=dropdown-menu-shortcut]"), "color")).toBe(text)
  })

  test("on dark points --accent at --muted, so the highlight shows on the menu", { tag: "@enhancement" }, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("theme", "dark"))
    await openFixture(page)
    const menu = await openMenu(page, "Options")
    const [accent, muted] = await menu.evaluate((el) => [
      getComputedStyle(el).getPropertyValue("--accent").trim(),
      getComputedStyle(document.documentElement).getPropertyValue("--muted").trim(),
    ])
    expect(accent).toBe(muted)
  })

  test("on a phone a tap opens it and a tap on an item runs it and closes it", async ({ page, isMobile }) => {
    test.skip(!isMobile, "a tap needs a touch screen")
    await openFixture(page)
    await page.getByRole("button", { name: "Options" }).tap()
    const menu = page.getByRole("menu", { name: "Options" })
    await expect(menu).toBeVisible()
    await menu.getByRole("menuitem", { name: "Rename" }).tap()
    await expect(menu).toBeHidden()
  })
})
