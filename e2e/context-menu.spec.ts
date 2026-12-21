import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, hoverItem, hydrated, pressMenuKey, resolveColor } from "./helpers"

// Context Menu in a real browser, what jsdom cannot do or measure: where the menu opens
// at the pointer and from the Menu key, flipping and scrolling at the screen's edge,
// sizes and radii, the highlight under the pointer, Tab and focus as the browser moves
// it, a menu in a Dialog, RTL, forced colors, dark and 320px. The rest of its list is
// in tests/context-menu.test.tsx.

const box = async (locator: Locator) => (await locator.boundingBox())!

async function openFixture(page: Page) {
  await page.goto("/fixtures/context-menu")
  await page.locator("main").waitFor()
}

/** Right-clicks an area at a point inside it and waits for the 150ms opening to finish. */
async function rightClick(page: Page, area: Locator, at = { x: 40, y: 30 }) {
  await area.scrollIntoViewIfNeeded()
  const b = await box(area)
  await area.click({ button: "right", position: at })
  const menu = page.getByRole("menu").first()
  await expect(menu).toBeVisible()
  await expect.poll(() => css(menu, "opacity")).toBe("1")
  await expect.poll(() => css(menu, "scale")).toMatch(/^(none|1)$/)
  return { menu, pointer: { x: b.x + at.x, y: b.y + at.y } }
}

const demo = (page: Page) => page.getByText("Right-click here, or press and hold")

test.describe("Context Menu", () => {
  test("opens at the pointer: its corner just right of it, the first row level with it, rounded 8, rows 32 rounded 4", async ({ page, isMobile }) => {
    test.skip(isMobile, "no right click on a phone")
    await openFixture(page)
    const { menu, pointer } = await rightClick(page, demo(page))
    const b = await box(menu)
    expect(b.x - pointer.x).toBeGreaterThanOrEqual(0)
    expect(b.x - pointer.x).toBeLessThanOrEqual(4)
    const first = await box(menu.getByRole("menuitem").first())
    expect(pointer.y).toBeGreaterThanOrEqual(first.y)
    expect(pointer.y).toBeLessThanOrEqual(first.y + first.height)
    expect(await css(menu, "border-top-left-radius")).toBe("8px")
    expect(first.height).toBe(32)
    expect(await css(menu.getByRole("menuitem").first(), "border-top-left-radius")).toBe("4px")
    await expect(menu).toBeFocused()
  })

  test("the Menu key opens it on the first item, at the middle of the focused area", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openFixture(page)
    const area = demo(page)
    await area.focus()
    const a = await box(area)
    await pressMenuKey(page)
    const menu = page.getByRole("menu", { name: "Page" })
    await expect(menu).toBeVisible()
    await expect(menu.getByRole("menuitem", { name: "Back" })).toBeFocused()
    await expect.poll(() => css(menu, "opacity")).toBe("1")
    const b = await box(menu)
    // The browser reports the area's middle as the point; the menu opens there.
    expect(Math.abs(b.x - (a.x + a.width / 2))).toBeLessThanOrEqual(4)
  })

  test("Tab and Shift+Tab close it, focus going back to the area", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openFixture(page)
    const area = demo(page)
    for (const key of ["Tab", "Shift+Tab"]) {
      await area.focus()
      await pressMenuKey(page)
      await expect(page.getByRole("menuitem", { name: "Back" })).toBeFocused()
      await page.keyboard.press(key)
      await expect(page.getByRole("menu"), key).toHaveCount(0)
      await expect(area, key).toBeFocused()
    }
  })

  test("opens a submenu beside its row on hover and keeps it while the pointer moves into it", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on a phone")
    await openFixture(page)
    const { menu } = await rightClick(page, demo(page))
    const row = menu.getByRole("menuitem", { name: "More tools" })
    await row.hover()
    const sub = page.getByRole("menu", { name: "More tools" })
    await expect(sub).toBeVisible()
    await expect.poll(() => css(sub, "opacity")).toBe("1")
    const [m, r, s, first] = await Promise.all([box(menu), box(row), box(sub), box(sub.getByRole("menuitem").first())])
    expect(s.x - (m.x + m.width)).toBeCloseTo(0, 0)
    expect(Math.abs(first.y - r.y)).toBeLessThanOrEqual(1)
    await hoverItem(sub.getByRole("menuitem", { name: "Developer tools" }))
    await expect(sub.getByRole("menuitem", { name: "Developer tools" })).toHaveAttribute("data-highlighted", "")
  })

  test("lights the item under the pointer with --accent, a destructive one keeping its red text", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on a phone")
    await openFixture(page)
    const { menu } = await rightClick(page, page.getByText("Invoice 0142.pdf"), { x: 10, y: 8 })
    const remove = menu.getByRole("menuitem", { name: "Delete" })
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
    expect(await css(remove, "color")).toBe(await resolveColor(page, "var(--destructive)"))
  })

  test("in a list, a right click on a row opens that row's menu, and its ⋯ button opens the same actions", async ({ page, isMobile }) => {
    test.skip(isMobile, "no right click on a phone")
    await openFixture(page)
    const { menu } = await rightClick(page, page.getByText("Brand guidelines.pdf"), { x: 10, y: 8 })
    await expect(menu).toHaveAccessibleName("Brand guidelines.pdf")
    await page.keyboard.press("Escape")
    await expect(page.getByRole("menu")).toHaveCount(0)
    await page.getByRole("button", { name: "Actions for Brand guidelines.pdf" }).click()
    await expect(page.getByRole("menu").getByRole("menuitem", { name: /Duplicate/ })).toBeVisible()
  })

  test("closes on a click outside", async ({ page, isMobile }) => {
    test.skip(isMobile, "no right click on a phone")
    await openFixture(page)
    await rightClick(page, demo(page))
    await page.mouse.click(5, 5)
    await expect(page.getByRole("menu")).toHaveCount(0)
  })

  test("flips to stay on screen when opened in the bottom corner", async ({ page, isMobile }) => {
    test.skip(isMobile, "no right click on a phone")
    await openFixture(page)
    const area = page.getByText("In the corner")
    await area.scrollIntoViewIfNeeded()
    const a = await box(area)
    const { menu } = await rightClick(page, area, { x: a.width - 6, y: a.height - 6 })
    const b = await box(menu)
    const viewport = page.viewportSize()!
    expect(b.x + b.width).toBeLessThanOrEqual(viewport.width)
    expect(b.y + b.height).toBeLessThanOrEqual(viewport.height)
    expect(b.x).toBeGreaterThanOrEqual(0)
    expect(b.y).toBeGreaterThanOrEqual(0)
  })

  test("a long menu stays on screen and scrolls inside", async ({ page, isMobile }) => {
    test.skip(isMobile, "no right click on a phone")
    await openFixture(page)
    const { menu } = await rightClick(page, page.getByText("Long menu", { exact: true }))
    const b = await box(menu)
    expect(b.y).toBeGreaterThanOrEqual(0)
    expect(b.y + b.height).toBeLessThanOrEqual(page.viewportSize()!.height)
    expect(await menu.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
    await page.keyboard.press("End")
    await expect(menu.getByRole("menuitem", { name: "Project 60" })).toBeInViewport()
  })

  test("in a Dialog the menu opens above it, the first Escape closes only the menu, the second the dialog", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openFixture(page)
    await page.getByRole("button", { name: "Edit project" }).click()
    const dialog = page.getByRole("dialog", { name: "Edit project" })
    await expect(dialog).toBeVisible()
    const area = dialog.getByText("Cover image")
    await area.focus()
    await pressMenuKey(page)
    const item = page.getByRole("menuitem", { name: "Replace" })
    await expect(item).toBeFocused()
    const onTop = await item.evaluate((el) => {
      const r = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
    })
    expect(onTop, "the menu is on top of the dialog").toBe(true)
    await page.keyboard.press("Escape")
    await expect(page.getByRole("menu")).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await expect(area).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
  })

  test("in RTL opens to the left of the pointer, its submenu to the left of its row, the chevron mirrored", async ({ page, isMobile }) => {
    test.skip(isMobile, "no right click on a phone")
    await openFixture(page)
    const area = page.getByText("انقر بزر الفأرة الأيمن هنا")
    const a = await box(area)
    const { menu, pointer } = await rightClick(page, area, { x: a.width - 40, y: 30 })
    const b = await box(menu)
    expect(pointer.x - (b.x + b.width)).toBeGreaterThanOrEqual(0)
    expect(pointer.x - (b.x + b.width)).toBeLessThanOrEqual(4)
    const row = menu.getByRole("menuitem", { name: "نقل إلى" })
    expect(await row.locator("span:has(> svg)").evaluate((el) => getComputedStyle(el).scale)).toBe("-1 1")
    await row.focus()
    await page.keyboard.press("ArrowLeft")
    const sub = page.getByRole("menu", { name: "نقل إلى" })
    await expect(sub).toBeVisible()
    await expect.poll(() => css(sub, "opacity")).toBe("1")
    expect(b.x - ((await box(sub)).x + (await box(sub)).width)).toBeCloseTo(0, 0)
  })

  test("at 320px stays inside the screen", async ({ page, isMobile }) => {
    test.skip(isMobile, "no right click on a phone")
    await page.setViewportSize({ width: 320, height: 640 })
    await openFixture(page)
    const area = demo(page)
    const a = await box(area)
    const { menu } = await rightClick(page, area, { x: a.width - 10, y: 30 })
    const b = await box(menu)
    expect(b.x).toBeGreaterThanOrEqual(0)
    expect(b.x + b.width).toBeLessThanOrEqual(320)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })

  test("in forced colors the menu has a visible edge and the focused item Highlight", async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    test.skip(isMobile, "keyboard focus")
    await page.emulateMedia({ forcedColors: "active" })
    await openFixture(page)
    await demo(page).focus()
    await pressMenuKey(page)
    const menu = page.getByRole("menu", { name: "Page" })
    await expect(menu).toBeVisible()
    expect(await css(menu, "border-top-style")).toBe("solid")
    const lit = menu.getByRole("menuitem", { name: "Back" })
    await expect(lit).toBeFocused()
    expect(await css(lit, "background-color")).toBe(await resolveColor(page, "Highlight"))
  })

  test("in forced colors the focused item's icon takes HighlightText", async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    test.skip(isMobile, "keyboard focus")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto("/fixtures/context-menu/kitchen-sink")
    const row = page.locator('[data-variant="list"] [data-slot=context-menu-trigger]').first()
    await hydrated(row)
    await row.click({ button: "right", position: { x: 40, y: 20 } })
    await expect(page.getByRole("menu")).toBeVisible()
    await page.keyboard.press("ArrowDown")
    const lit = page.getByRole("menuitem").first()
    await expect(lit).toBeFocused()
    expect(await css(lit.locator("svg").first(), "color")).toBe(await resolveColor(page, "HighlightText"))
  })

  test("on dark points --accent at --muted, so the highlight shows on the menu", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no right click on a phone")
    await page.addInitScript(() => localStorage.setItem("theme", "dark"))
    await openFixture(page)
    const { menu } = await rightClick(page, demo(page))
    const [accent, muted] = await menu.evaluate((el) => [
      getComputedStyle(el).getPropertyValue("--accent").trim(),
      getComputedStyle(document.documentElement).getPropertyValue("--muted").trim(),
    ])
    expect(accent).toBe(muted)
  })
})
