import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Menubar in a real browser, what jsdom cannot do or measure: focus as the browser
// moves it between the menus, Arrow Left back to the previous menu, the pointer
// switching menus while one is open, where a menu sits under the bar, sizes, RTL,
// forced colors and a bar on a phone. The rest of its list is in tests/menubar.test.tsx.

const box = async (locator: Locator) => (await locator.boundingBox())!

async function openFixture(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto("/fixtures/menubar")
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
  await expect(page.getByRole("menubar", { name: "Document" })).toBeVisible()
}

const bar = (page: Page, name = "Document") => page.getByRole("menubar", { name })
const menuName = (page: Page, name: string, barName = "Document") => bar(page, barName).getByRole("menuitem", { name, exact: true })

/** The one open menu, once it has stopped fading in. */
async function openMenu(page: Page, name: string) {
  const menu = page.getByRole("menu", { name })
  await expect(menu).toBeVisible()
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {}))))
  return menu
}

test.describe("Menubar", () => {
  test("is one Tab stop: Tab reaches the first menu's name and the next Tab leaves the bar", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openFixture(page)
    await page.getByRole("button", { name: "Before" }).focus()
    await page.keyboard.press("Tab")
    await expect(menuName(page, "File")).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(page.getByRole("button", { name: "After" })).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(menuName(page, "File")).toBeFocused()
  })

  test("moves between the names with the arrows, round at the ends, and to the ends with Home and End", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openFixture(page)
    await menuName(page, "File").focus()
    for (const [key, name] of [
      ["ArrowRight", "Edit"],
      ["ArrowRight", "View"],
      ["ArrowRight", "File"],
      ["ArrowLeft", "View"],
      ["Home", "File"],
      ["End", "View"],
    ]) {
      await page.keyboard.press(key)
      await expect(menuName(page, name), `${key} → ${name}`).toBeFocused()
    }
    await expect(page.getByRole("menu")).toHaveCount(0)
    // The bar remembers where focus was: Tab away and back lands on the same name.
    await page.keyboard.press("Tab")
    await page.keyboard.press("Shift+Tab")
    await expect(menuName(page, "View")).toBeFocused()
  })

  test("opens a menu with Arrow Down on its first item, and Arrow Right and Arrow Left go to the next and the previous menu", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openFixture(page)
    await menuName(page, "File").focus()
    await page.keyboard.press("ArrowDown")
    const file = await openMenu(page, "File")
    await expect(file.getByRole("menuitem", { name: "New tab" })).toBeFocused()
    await expect(menuName(page, "File")).toHaveAttribute("aria-expanded", "true")

    await page.keyboard.press("ArrowRight")
    const edit = await openMenu(page, "Edit")
    await expect(page.getByRole("menu")).toHaveCount(1)
    await expect(menuName(page, "File")).toHaveAttribute("aria-expanded", "false")
    // Focus is in the new menu, so the next arrow acts on it.
    expect(await edit.evaluate((el) => el.contains(document.activeElement))).toBe(true)
    await page.keyboard.press("ArrowDown")
    await expect(edit.getByRole("menuitem", { name: "Undo" })).toBeFocused()

    await page.keyboard.press("ArrowLeft")
    await openMenu(page, "File")
    await expect(page.getByRole("menu")).toHaveCount(1)
    await expect(menuName(page, "Edit")).toHaveAttribute("aria-expanded", "false")

    // From the first menu Arrow Left goes round to the last.
    await page.keyboard.press("ArrowLeft")
    await openMenu(page, "View")
    await expect(page.getByRole("menu")).toHaveCount(1)
  })

  test("closes the menu on Escape with focus back on its name, and runs an item with Enter", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openFixture(page)
    await menuName(page, "Edit").focus()
    await page.keyboard.press("Enter")
    const edit = await openMenu(page, "Edit")
    await page.keyboard.press("Escape")
    await expect(edit).toBeHidden()
    await expect(menuName(page, "Edit")).toBeFocused()

    await page.keyboard.press(" ")
    await openMenu(page, "Edit")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    await expect(page.getByRole("menu")).toHaveCount(0)
    await expect(page.getByLabel("Ran")).toHaveText("Redo")
    await expect(menuName(page, "Edit")).toBeFocused()
  })

  test("opens a submenu beside its row with Arrow Right, and Arrow Left closes only the submenu", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openFixture(page)
    await menuName(page, "File").click()
    const file = await openMenu(page, "File")
    const share = file.getByRole("menuitem", { name: "Share" })
    await share.focus()
    await page.keyboard.press("ArrowRight")
    const sub = page.getByRole("menu", { name: "Share" })
    await expect(sub).toBeVisible()
    await expect(sub.getByRole("menuitem", { name: "Email a link" })).toBeFocused()
    const row = await box(share)
    const subBox = await box(sub)
    expect(subBox.x).toBeGreaterThanOrEqual(row.x + row.width - 8)
    await page.keyboard.press("ArrowLeft")
    await expect(sub).toBeHidden()
    await expect(file).toBeVisible()
    await expect(share).toBeFocused()
  })

  test("switches to the menu under the pointer while one is open, and opens none by hover alone", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on a phone")
    await openFixture(page)
    await menuName(page, "View").hover()
    await page.waitForTimeout(300)
    await expect(page.getByRole("menu")).toHaveCount(0)
    await menuName(page, "File").click()
    await openMenu(page, "File")
    await menuName(page, "View").hover()
    await openMenu(page, "View")
    await expect(page.getByRole("menu")).toHaveCount(1)
    await expect(menuName(page, "File")).toHaveAttribute("aria-expanded", "false")
    // A second click on the open menu's name closes it.
    await menuName(page, "View").click()
    await expect(page.getByRole("menu")).toHaveCount(0)
  })

  test("draws the bar 40 tall on the outlined surface, 4 inside, its names 32 tall and 4 apart, rounded 12 and 8", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openFixture(page, theme)
      const area = await box(bar(page))
      expect(area.height).toBe(40)
      expect(await css(bar(page), "border-top-left-radius")).toBe("12px")
      expect(await css(bar(page), "background-color")).toBe(await resolveColor(page, "var(--outline-fill)"))
      const file = await box(menuName(page, "File"))
      const edit = await box(menuName(page, "Edit"))
      const view = await box(menuName(page, "View"))
      expect(file.height).toBe(32)
      expect(Math.round(file.x - area.x)).toBe(4)
      expect(Math.round(file.y - area.y)).toBe(4)
      expect(Math.round(edit.x - (file.x + file.width))).toBe(4)
      expect(Math.round(area.x + area.width - (view.x + view.width))).toBe(4)
      expect(await css(menuName(page, "File"), "border-top-left-radius")).toBe("8px")
      expect(await css(menuName(page, "File"), "font-size")).toBe("14px")
    }
  })

  test("opens a menu 6 under the bar, its start edge on the bar's, and lights the open name", async ({ page }) => {
    await openFixture(page)
    const rest = await css(menuName(page, "File"), "background-color")
    await menuName(page, "File").click()
    const file = await openMenu(page, "File")
    const area = await box(bar(page))
    const menu = await box(file)
    expect(Math.round(menu.y - (area.y + area.height))).toBe(6)
    expect(Math.round(menu.x)).toBe(Math.round(area.x))
    expect(await css(menuName(page, "File"), "background-color")).not.toBe(rest)
    // A menu further along starts under its own name, 4 back to the name's padding.
    await page.keyboard.press("Escape")
    await expect(file).toBeHidden()
    await menuName(page, "View").click()
    const view = await box(await openMenu(page, "View"))
    const name = await box(menuName(page, "View"))
    expect(Math.round(view.x)).toBe(Math.round(name.x) - 4)
    expect(Math.round(view.y - (area.y + area.height))).toBe(6)
  })

  test("keeps a disabled menu in the arrow order, faded to 60% and not-allowed, and never opens it", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    await openFixture(page)
    const edit = menuName(page, "Edit", "Draft")
    await expect(edit).toHaveAttribute("aria-disabled", "true")
    expect(await css(edit, "opacity")).toBe("0.6")
    expect(await css(edit, "cursor")).toBe("not-allowed")
    await edit.click({ force: true })
    await expect(page.getByRole("menu")).toHaveCount(0)
    if (isMobile) return
    await menuName(page, "File", "Draft").focus()
    await page.keyboard.press("ArrowRight")
    await expect(edit).toBeFocused()
    await page.keyboard.press("Enter")
    await page.keyboard.press("ArrowDown")
    await expect(page.getByRole("menu")).toHaveCount(0)
    await page.keyboard.press("ArrowRight")
    await expect(menuName(page, "View", "Draft")).toBeFocused()
    await page.keyboard.press("ArrowLeft")
    await expect(edit).toBeFocused()
  })

  test("in RTL the names run from the right, the arrows turn round and a menu's start edge is the bar's right", async ({ page, isMobile }) => {
    await openFixture(page)
    const rtl = bar(page, "المستند")
    const file = rtl.getByRole("menuitem", { name: "ملف" })
    const edit = rtl.getByRole("menuitem", { name: "تحرير" })
    expect((await box(file)).x).toBeGreaterThan((await box(edit)).x)
    await file.click()
    const menu = page.getByRole("menu")
    await expect(menu).toBeVisible()
    await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {}))))
    const area = await box(rtl)
    const menuBox = await box(menu)
    expect(Math.round(menuBox.y - (area.y + area.height))).toBe(6)
    // On a phone the menu is moved to stay on the screen, so its edge is measured on a wide one.
    if (!isMobile) expect(Math.round(menuBox.x + menuBox.width)).toBe(Math.round(area.x + area.width))
    await page.keyboard.press("Escape")
    await expect(menu).toBeHidden()
    if (isMobile) return
    await file.focus()
    await page.keyboard.press("ArrowLeft")
    await expect(edit).toBeFocused()
    await page.keyboard.press("ArrowRight")
    await expect(file).toBeFocused()
  })

  test("follows a link item to its address", async ({ page }) => {
    await openFixture(page)
    await menuName(page, "View").click()
    const view = await openMenu(page, "View")
    const link = view.getByRole("menuitem", { name: "Help page" })
    await expect(link).toHaveAttribute("href", "#help")
    await link.click()
    await expect(page).toHaveURL(/#help$/)
    await expect(page.getByRole("menu")).toHaveCount(0)
  })

  test("shows the focus outline on a name reached with the keyboard", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openFixture(page)
    await page.getByRole("button", { name: "Before" }).focus()
    await page.keyboard.press("Tab")
    const file = menuName(page, "File")
    expect(await css(file, "outline-style")).toBe("solid")
    expect(await css(file, "outline-width")).toBe("2px")
    expect(await css(file, "outline-color")).toBe(await resolveColor(page, "var(--ring)"))
  })

  test("draws the bar's edge in CanvasText under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openFixture(page)
    expect(await css(bar(page), "border-top-width")).toBe("1px")
    expect(await css(bar(page), "border-top-color")).toBe(await resolveColor(page, "CanvasText"))
  })

  test("at 320px stays one row 40 tall that scrolls sideways under a fade, and the page does not scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openFixture(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    const wide = bar(page, "Everything")
    const scroller = page.locator("[data-slot=menubar-scroller]").filter({ has: wide })
    expect((await box(wide)).height).toBe(40)
    expect(await scroller.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
    const frame = await box(scroller)
    expect(Math.round(frame.x + frame.width)).toBeLessThanOrEqual(320)
    await expect(scroller).toHaveAttribute("data-fade", "right")
    expect(await css(scroller, "mask-image")).not.toBe("none")
    expect(await css(scroller, "scrollbar-width")).toBe("none")
    // Swiped to the end, the fade moves to the other edge.
    await scroller.evaluate((el) => el.scrollTo(el.scrollWidth, 0))
    await expect(scroller).toHaveAttribute("data-fade", "left")
    await scroller.evaluate((el) => el.scrollTo(60, 0))
    await expect(scroller).toHaveAttribute("data-fade", "both")
  })

  test("brings a menu's name past the edge into view when the arrow keys reach it, and its menu opens on the screen", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await page.setViewportSize({ width: 320, height: 640 })
    await openFixture(page)
    const wide = bar(page, "Everything")
    const scroller = page.locator("[data-slot=menubar-scroller]").filter({ has: wide })
    await wide.getByRole("menuitem", { name: "File", exact: true }).focus()
    await page.keyboard.press("End")
    const help = wide.getByRole("menuitem", { name: "Help", exact: true })
    await expect(help).toBeFocused()
    await expect.poll(() => scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
    const place = await box(help)
    expect(place.x).toBeGreaterThanOrEqual(0)
    expect(Math.round(place.x + place.width)).toBeLessThanOrEqual(320)
    await page.keyboard.press("ArrowDown")
    const menu = await openMenu(page, "Help")
    const menuBox = await box(menu)
    expect(menuBox.x).toBeGreaterThanOrEqual(0)
    expect(Math.round(menuBox.x + menuBox.width)).toBeLessThanOrEqual(320)
  })

  test("takes a press on a name half under the fade without the row sliding away from the pointer", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openFixture(page)
    const wide = bar(page, "Everything")
    const scroller = page.locator("[data-slot=menubar-scroller]").filter({ has: wide })
    const frame = await box(scroller)
    // The name that the right edge cuts.
    const cut = await wide.getByRole("menuitem").evaluateAll((names, edge) => {
      const found = names.find((name) => { const r = name.getBoundingClientRect(); return r.left < edge - 6 && r.right > edge })
      return found ? (found.textContent ?? "").trim() : null
    }, frame.x + frame.width - 4)
    test.skip(cut === null, "no name sits across the edge at this width")
    const name = wide.getByRole("menuitem", { name: cut!, exact: true })
    const place = await box(name)
    await page.mouse.click(place.x + 6, place.y + place.height / 2)
    await openMenu(page, cut!)
  })
})
