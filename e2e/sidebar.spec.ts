import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Sidebar in a real browser, what jsdom cannot do or measure: its width and the icon
// rail, the slide off the screen, the floating and inset looks, a right sidebar, rows
// and their fills, a second level, actions, a disabled row, the sheet it becomes on a
// phone, RTL, forced colors and 320px. The rest is in tests/sidebar.test.tsx.

const sink = "/fixtures/sidebar/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const sidebar = (page: Page, name: string) => variant(page, name).locator("[data-slot=sidebar]").first()
const panel = (page: Page, name: string) => variant(page, name).locator("[data-slot=sidebar-container]").first()
const trigger = (page: Page, name: string) => variant(page, name).locator("[data-slot=sidebar-trigger]").first()
/** Every animation that ends has ended (a skeleton's pulse never does). */
const still = (page: Page) =>
  page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
        .map((animation) => animation.finished.catch(() => {})),
    ),
  )
const tooltip = (page: Page) => page.locator("[data-slot=tooltip-content]:visible")

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
  await expect.poll(() => page.locator("[data-slot=sidebar-trigger]").first().evaluate((el) => Object.keys(el).some((key) => key.startsWith("__reactProps$")))).toBe(true)
}

test.describe("Sidebar, on a wide screen", () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, "below 768px the sidebar is a sheet: the last group covers it")
    await page.setViewportSize({ width: 1280, height: 900 })
  })

  test("is 256 wide with rows 32 tall rounded 8, and narrows to a 49px rail of 32px squares on its trigger", async ({ page }) => {
    await openIn(page)
    const side = sidebar(page, "icon")
    await expect(side).toHaveAttribute("data-state", "expanded")
    expect(Math.round((await box(panel(page, "icon"))).width)).toBe(256)
    const row = side.locator("[data-slot=sidebar-menu-button]").first()
    expect((await box(row)).height).toBe(32)
    expect(await css(row, "border-top-left-radius")).toBe("8px")
    expect((await box(row.locator("svg").first())).width).toBe(14)
    expect(await css(row.locator("svg").first(), "stroke-width")).toBe("2.571px")
    await expect(trigger(page, "icon")).toHaveAttribute("aria-expanded", "true")
    await trigger(page, "icon").click()
    await expect(side).toHaveAttribute("data-state", "collapsed")
    await expect(trigger(page, "icon")).toHaveAttribute("aria-expanded", "false")
    await still(page)
    const rail = await box(panel(page, "icon"))
    expect(Math.round(rail.width)).toBe(49)
    const square = await box(row)
    expect([Math.round(square.width), square.height]).toEqual([32, 32])
    expect(Math.round(square.x - rail.x)).toBe(8)
    // Its text is cut from view but stays its name.
    await expect(row).toHaveAccessibleName("Inbox")
  })

  test("shows a row's tooltip on the rail and none while the sidebar is open", { tag: "@enhancement" }, async ({ page }) => {
    await openIn(page)
    const row = sidebar(page, "icon").locator("[data-slot=sidebar-menu-button]").first()
    await row.hover()
    await page.waitForTimeout(700)
    await expect(tooltip(page)).toHaveCount(0)
    await page.mouse.move(2, 2)
    await trigger(page, "icon").click()
    await still(page)
    await row.hover()
    await expect(tooltip(page)).toHaveText("Inbox")
    await expect(row).not.toHaveAttribute("aria-describedby", /.+/)
  })

  test("slides off the screen and leaves nothing inside for Tab, then back", async ({ page }) => {
    await openIn(page)
    const side = sidebar(page, "offcanvas")
    const frame = await box(variant(page, "offcanvas").locator("[data-slot=sidebar-wrapper]"))
    const open = await box(panel(page, "offcanvas"))
    // The example's frame has a 1px border, and the sidebar starts inside it.
    expect(Math.round(open.x)).toBe(Math.round(frame.x) + 1)
    expect(await css(panel(page, "offcanvas"), "transition-duration")).toContain("0.2s")
    await trigger(page, "offcanvas").click()
    await expect(side).toHaveAttribute("data-state", "collapsed")
    await still(page)
    const shut = await box(panel(page, "offcanvas"))
    expect(shut.x + shut.width).toBeLessThanOrEqual(frame.x + 2)
    const link = side.locator("a[href]").first()
    await link.evaluate((el) => (el as HTMLElement).focus())
    expect(await link.evaluate((el) => el === document.activeElement)).toBe(false)
    await trigger(page, "offcanvas").click()
    await expect(side).toHaveAttribute("data-state", "expanded")
    await still(page)
    expect(Math.round((await box(panel(page, "offcanvas"))).x)).toBe(Math.round(frame.x) + 1)
  })

  test("takes a press on a row of a framed sidebar after the page has scrolled", { tag: "@enhancement" }, async ({ page }) => {
    await openIn(page)
    // The last example on the page, so the page scrolls to reach it. Safari lost the
    // rows of a sidebar framed with contain: layout once the page had scrolled.
    const side = page.locator("section[data-variant]").last().locator("[data-slot=sidebar]").first()
    const link = side.locator("a[href^='#'][data-slot=sidebar-menu-button]").first()
    await link.scrollIntoViewIfNeeded()
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(500)
    const area = await box(link)
    const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("[data-slot=sidebar-menu-button]") !== null, [area.x + area.width / 2, area.y + area.height / 2])
    expect(hit).toBe(true)
    const href = await link.getAttribute("href")
    await link.click()
    await expect(page).toHaveURL(new RegExp(`${href}$`))
  })

  test("does not animate the slide under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await openIn(page)
    expect(await css(panel(page, "offcanvas"), "transition-property")).toBe("none")
  })

  test("floats 8 from the frame's edges, rounded 16, and sets the inset page 8 from the sidebar, rounded 16", async ({ page }) => {
    await openIn(page)
    const frame = await box(variant(page, "floating").locator("[data-slot=sidebar-wrapper]"))
    const inner = variant(page, "floating").locator("[data-slot=sidebar-inner]")
    const floating = await box(inner)
    expect(Math.round(floating.x - frame.x)).toBe(8 + 1)
    expect(Math.round(floating.y - frame.y)).toBe(8 + 1)
    expect(await css(inner, "border-top-left-radius")).toBe("16px")
    const inset = variant(page, "inset").locator("[data-slot=sidebar-inset]")
    expect(await css(inset, "border-top-left-radius")).toBe("16px")
    const insetFrame = await box(variant(page, "inset").locator("[data-slot=sidebar-wrapper]"))
    const page_ = await box(inset)
    expect(Math.round(insetFrame.x + insetFrame.width - (page_.x + page_.width))).toBe(8 + 1)
  })

  test("sits at the right with side right, and leaves through the right", async ({ page }) => {
    await openIn(page)
    const frame = await box(variant(page, "right").locator("[data-slot=sidebar-wrapper]"))
    const open = await box(panel(page, "right"))
    expect(Math.round(open.x + open.width)).toBe(Math.round(frame.x + frame.width) - 1)
    await expect(sidebar(page, "right")).toHaveAttribute("data-side", "right")
  })

  test("fills the current row and the row under the pointer with the sidebar's accent, in both themes", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openIn(page, theme)
      const side = sidebar(page, "icon")
      const accent = await resolveColor(page, "var(--sidebar-accent)")
      const current = side.locator("[data-slot=sidebar-menu-button][data-active]").first()
      await expect(current).toHaveAttribute("aria-current", "page")
      expect(await css(current, "background-color"), theme).toBe(accent)
      const other = side.locator("[data-slot=sidebar-menu-button]:not([data-active])").first()
      expect(await css(other, "background-color"), theme).toBe("rgba(0, 0, 0, 0)")
      await other.hover()
      expect(await css(other, "background-color"), theme).toBe(accent)
      expect(await css(panel(page, "icon").locator("[data-slot=sidebar-inner]"), "background-color"), theme).toBe(await resolveColor(page, "var(--sidebar)"))
    }
  })

  test("opens and folds a second level from its row, whose rows are 28 tall", async ({ page }) => {
    await openIn(page)
    const side = sidebar(page, "submenu")
    const open = side.locator('[data-slot=collapsible-trigger][aria-expanded="true"]').first()
    await expect(open).toBeVisible()
    const sub = side.locator("[data-slot=sidebar-menu-sub-button]").first()
    expect((await box(sub)).height).toBe(28)
    const name = (await open.innerText()).trim()
    await open.click()
    await expect(side.getByRole("button", { name })).toHaveAttribute("aria-expanded", "false")
    // The open row is not lit: only a row that opens a menu is.
    expect(await css(side.getByRole("button", { name }), "background-color")).not.toBe(await resolveColor(page, "var(--sidebar-primary)"))
  })

  test("draws a row's action 20 square, shows it under the pointer, and opens its menu", async ({ page }) => {
    await openIn(page)
    const side = sidebar(page, "actions")
    const action = side.locator("[data-slot=sidebar-menu-action]").first()
    await action.locator("xpath=ancestor::*[@data-slot='sidebar-menu-item'][1]").hover()
    const area = await box(action)
    expect([area.width, area.height]).toEqual([20, 20])
    await expect(action).toHaveAccessibleName(/.+/)
    await action.click()
    const menu = page.getByRole("menu")
    await expect(menu).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(menu).toHaveCount(0)
  })

  test("keeps a disabled row focusable at 60%, stops its click, and says why on focus", { tag: "@enhancement" }, async ({ page, browserName }) => {
    await openIn(page)
    const side = sidebar(page, "disabled")
    const row = side.locator('[data-slot=sidebar-menu-button][aria-disabled="true"]').first()
    expect(await css(row, "opacity")).toBe("0.6")
    expect(await css(row, "cursor")).toBe("not-allowed")
    const url = page.url()
    await row.click({ force: true })
    expect(page.url()).toBe(url)
    await row.focus()
    await expect(row).toBeFocused()
    // Safari's Tab passes over links unless a setting says otherwise, so the walk back
    // and forth that shows a tooltip in the other engines lands elsewhere there.
    if (browserName === "webkit") return
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(row).toBeFocused()
    await expect(tooltip(page)).toBeVisible()
  })

  test("follows the state held outside it", async ({ page }) => {
    await openIn(page)
    const section = variant(page, "controlled")
    const side = section.locator("[data-slot=sidebar]").first()
    const before = await side.getAttribute("data-state")
    await section.locator("[data-slot=sidebar-inset] button, [data-slot=sidebar-inset] [role=switch]").first().click()
    await expect(side).not.toHaveAttribute("data-state", before!)
  })

  test("in RTL sits at the right, its rows starting there", async ({ page }) => {
    await openIn(page)
    const frame = await box(variant(page, "rtl").locator("[data-slot=sidebar-wrapper]"))
    const open = await box(panel(page, "rtl"))
    expect(Math.round(open.x + open.width)).toBe(Math.round(frame.x + frame.width) - 1)
    expect(await css(sidebar(page, "rtl").locator("[data-slot=sidebar-menu-button]").first(), "direction")).toBe("rtl")
  })

  test("paints the current row Highlight under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const current = sidebar(page, "icon").locator("[data-slot=sidebar-menu-button][data-active]").first()
    expect(await css(current, "background-color")).toBe(await resolveColor(page, "Highlight"))
  })
})

test.describe("Sidebar, on a phone", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 780 })
  })

  test("is a sheet 288 wide that its trigger opens, named, and Escape closes it with focus back on the trigger", async ({ page, isMobile }) => {
    await openIn(page)
    await expect(page.getByRole("dialog")).toHaveCount(0)
    const button = trigger(page, "icon")
    await button.scrollIntoViewIfNeeded()
    await button.click()
    const sheet = page.getByRole("dialog")
    await expect(sheet).toBeVisible()
    await expect(sheet).toHaveAccessibleName(/.+/)
    await still(page)
    expect(Math.round((await box(sheet)).width)).toBe(288)
    expect(Math.round((await box(sheet)).x)).toBe(0)
    await expect(sheet.locator("[data-slot=sheet-close-button]")).toHaveCount(0)
    if (isMobile) return
    await page.keyboard.press("Escape")
    await expect(sheet).toHaveCount(0)
    await expect(button).toBeFocused()
  })

  test("closes the sheet when a link in it is followed", async ({ page }) => {
    await openIn(page)
    const button = trigger(page, "icon")
    await button.scrollIntoViewIfNeeded()
    await button.click()
    const sheet = page.getByRole("dialog")
    await expect(sheet).toBeVisible()
    await still(page)
    await sheet.locator("a[href]").first().click()
    await expect(sheet).toHaveCount(0)
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})

// The sidebar as an app has it (app/fixtures/sidebar): the provider around the page, no frame.
test.describe("Sidebar, around a whole page", () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, "below 768px the sidebar is a sheet")
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto("/fixtures/sidebar")
    await expect.poll(() => page.locator("[data-slot=sidebar-trigger]").evaluate((el) => Object.keys(el).some((key) => key.startsWith("__reactProps$")))).toBe(true)
  })

  test("is fixed to the left edge, as tall as the window, and stays there while the page scrolls", async ({ page }) => {
    const side = page.locator("[data-slot=sidebar-container]")
    const area = await box(side)
    expect([area.x, area.y, Math.round(area.width), Math.round(area.height)]).toEqual([0, 0, 256, 800])
    await page.evaluate(() => window.scrollTo(0, 600))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(600)
    const after = await box(side)
    expect([after.x, after.y, Math.round(after.height)]).toEqual([0, 0, 800])
    // A row still takes a press after the scroll.
    await page.getByRole("link", { name: "Inbox" }).click()
    await expect(page).toHaveURL(/#inbox$/)
  })

  test("gives the page its width back when it collapses", async ({ page }) => {
    const gap = page.locator("[data-slot=sidebar-gap]")
    expect(Math.round((await box(gap)).width)).toBe(256)
    await page.locator("[data-slot=sidebar-trigger]").click()
    await expect(page.locator("[data-slot=sidebar]")).toHaveAttribute("data-state", "collapsed")
    await expect.poll(async () => Math.round((await box(gap)).width)).toBe(0)
    await expect.poll(async () => Math.round((await box(page.locator("[data-slot=sidebar-container]"))).x)).toBe(-256)
  })

  test("toggles on Command or Control with B, from the page and from a text field", { tag: "@enhancement" }, async ({ page }) => {
    const side = page.locator("[data-slot=sidebar]")
    await expect(side).toHaveAttribute("data-state", "expanded")
    await expect(page.locator("[data-slot=sidebar-trigger]")).toHaveAttribute("aria-keyshortcuts", /B/)
    await page.locator("body").click({ position: { x: 600, y: 400 } })
    await page.keyboard.press("ControlOrMeta+b")
    await expect(side).toHaveAttribute("data-state", "collapsed")
    await page.getByRole("textbox", { name: "Notes" }).focus()
    await page.keyboard.press("ControlOrMeta+b")
    await expect(side).toHaveAttribute("data-state", "expanded")
  })
})
