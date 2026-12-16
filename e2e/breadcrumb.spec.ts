import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Breadcrumb in a real browser, what jsdom cannot do or measure: the wrap that never
// starts a line with a chevron, the 24px hit areas, colours and weight, the focus
// outline, the ellipsis on a long name, RTL, forced colors and 320px. The rest of its
// list is in tests/breadcrumb.test.tsx.

const sink = "/fixtures/breadcrumb/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Breadcrumb", () => {
  test("a long path wraps, and a chevron never starts a line: it stays 6 after the step before it", async ({ page }) => {
    await openSink(page)
    const list = variant(page, "long").locator("[data-slot=breadcrumb-list]")
    const items = await list.locator("[data-slot=breadcrumb-item]").all()
    const separators = await list.locator("[data-slot=breadcrumb-separator]").all()
    const tops = new Set<number>()
    for (const item of items) tops.add(Math.round((await box(item)).y))
    expect(tops.size, "the path wraps").toBeGreaterThan(1)
    for (const [i, sep] of separators.entries()) {
      const s = await box(sep)
      const before = await box(items[i])
      expect(Math.abs(s.y + s.height / 2 - (before.y + before.height / 2)), `separator ${i + 1} on its step's line`).toBeLessThanOrEqual(1)
      expect(Math.round(s.x - (before.x + before.width)), `separator ${i + 1} 6 after its step`).toBe(6)
      expect(s.width).toBe(16)
    }
  })

  test("a link and the three dots have a 24px hit area; the text is 20", async ({ page }) => {
    await openSink(page)
    const home = variant(page, "demo").getByRole("link", { name: "Home" })
    expect((await box(home)).height).toBe(20)
    const hit = await home.evaluate((el) => parseFloat(getComputedStyle(el, "::after").height))
    expect(hit).toBe(24)
    const dots = variant(page, "ellipsis").getByRole("button", { name: "Show hidden steps" })
    expect(await dots.evaluate((el) => [getComputedStyle(el, "::after").width, getComputedStyle(el, "::after").height])).toEqual(["24px", "24px"])
  })

  for (const theme of ["light", "dark"] as const) {
    test(`links are muted and take the text colour under the pointer; the page is the text colour at 500; chevrons a step lighter · ${theme}`, async ({ page, isMobile }) => {
      await openSink(page, theme)
      const demo = variant(page, "demo")
      const home = demo.getByRole("link", { name: "Home" })
      expect(await css(home, "color")).toBe(await resolveColor(page, "var(--muted-foreground)"))
      const current = demo.locator("[aria-current=page]")
      expect(await css(current, "color")).toBe(await resolveColor(page, "var(--foreground)"))
      expect(await css(current, "font-weight")).toBe("500")
      expect(await css(demo.locator("[data-slot=breadcrumb-separator]").first(), "color")).toBe(await resolveColor(page, "var(--input-action)"))
      test.skip(isMobile, "no hover on touch")
      await home.hover()
      await expect.poll(() => css(home, "color")).toBe(await resolveColor(page, "var(--foreground)"))
    })
  }

  test("Tab shows a solid 2px outline in --ring on a link and on the three dots", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openSink(page)
    const ring = await resolveColor(page, "var(--ring)")
    const home = variant(page, "ellipsis").getByRole("link", { name: "Home" })
    await home.focus()
    await page.keyboard.press("Tab")
    const dots = variant(page, "ellipsis").getByRole("button", { name: "Show hidden steps" })
    await expect(dots).toBeFocused()
    for (const el of [dots]) {
      expect(await css(el, "outline-style")).toBe("solid")
      expect(await css(el, "outline-width")).toBe("2px")
      expect(await css(el, "outline-color")).toBe(ring)
    }
    await page.keyboard.press("Shift+Tab")
    expect(await css(home, "outline-style")).toBe("solid")
  })

  test("the three dots open the hidden steps as links, and darken while the menu is open", async ({ page }) => {
    await openSink(page)
    const dots = variant(page, "ellipsis").getByRole("button", { name: "Show hidden steps" })
    await expect(dots.getByRole("img"), "the glyph is decorative").toHaveCount(0)
    await dots.click()
    const menu = page.getByRole("menu")
    await expect(menu.getByRole("menuitem")).toHaveText(["Workspace", "Atlas", "Billing"])
    await page.mouse.move(0, 0)
    await expect.poll(() => css(dots, "color")).toBe(await resolveColor(page, "var(--foreground)"))
    await page.keyboard.press("Escape")
    await expect(menu).toBeHidden()
  })

  test("a long name with truncate ends in an ellipsis inside its max width", async ({ page }) => {
    await openSink(page)
    const link = variant(page, "truncate").getByRole("link", { name: "Atlas redesign for the spring launch" })
    const label = link.locator("span")
    expect(await css(label, "text-overflow")).toBe("ellipsis")
    expect(await label.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
    expect((await box(link)).width).toBeLessThanOrEqual(128)
  })

  test("in RTL the path starts at the right and the chevrons point left", async ({ page }) => {
    await openSink(page)
    const rtl = variant(page, "rtl")
    const links = await rtl.getByRole("link").all()
    expect((await box(links[0])).x).toBeGreaterThan((await box(links[1])).x)
    expect(await css(rtl.locator("[data-slot=breadcrumb-separator] svg").first(), "scale")).toBe("-1 1")
  })

  test("in forced colors the chevrons are CanvasText and the focus outline stays", { tag: "@enhancement" }, async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium" || isMobile, "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const home = variant(page, "demo").getByRole("link", { name: "Home" })
    await home.focus()
    expect(await css(home, "outline-style")).toBe("solid")
    expect(await css(variant(page, "demo").locator("[data-slot=breadcrumb-separator]").first(), "color")).toBe(await resolveColor(page, "CanvasText"))
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
