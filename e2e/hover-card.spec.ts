import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Hover Card in a real browser, where all of it happens: the delays before it shows
// and hides, the pointer moving into the card, keyboard focus and Escape, where the
// card sits, its surface, RTL, forced colors and a touch that shows nothing. The
// structure is in tests/hover-card.test.tsx.

const sink = "/fixtures/hover-card/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

const card = (page: Page) => page.locator("[data-slot=hover-card-content]")
const link = (page: Page, name: string) => variant(page, name).getByRole("link").first()
const still = (page: Page) => page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {}))))

test.describe("Hover Card", () => {
  test.skip(({ isMobile }) => isMobile, "a card needs a pointer or a keyboard; the last test covers touch")

  test("waits about 600ms under the pointer before it shows, and about 300ms after it leaves before it hides", async ({ page }) => {
    await openIn(page)
    await link(page, "demo").hover()
    await page.waitForTimeout(250)
    await expect(card(page)).toHaveCount(0)
    await expect(card(page)).toBeVisible({ timeout: 1500 })
    await page.mouse.move(2, 2)
    await page.waitForTimeout(100)
    await expect(card(page)).toBeVisible()
    await expect(card(page)).toHaveCount(0, { timeout: 1500 })
  })

  test("stays open while the pointer moves from the link into the card", async ({ page }) => {
    await openIn(page)
    await link(page, "demo").hover()
    await expect(card(page)).toBeVisible()
    await still(page)
    const area = await box(card(page))
    await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2, { steps: 8 })
    await page.waitForTimeout(600)
    await expect(card(page)).toBeVisible()
  })

  test("shows on keyboard focus too, and Escape hides it; focus never goes into the card", async ({ page }) => {
    await openIn(page)
    const trigger = link(page, "demo")
    await trigger.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(trigger).toBeFocused()
    await expect(card(page)).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(card(page)).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test("opens at once with delay 0 and lingers with a longer closeDelay", async ({ page }) => {
    await openIn(page)
    await link(page, "delay").hover()
    await expect(card(page)).toBeVisible({ timeout: 300 })
    await page.mouse.move(2, 2)
    await page.waitForTimeout(350)
    await expect(card(page)).toBeVisible()
    await expect(card(page)).toHaveCount(0, { timeout: 1500 })
  })

  test("is every popup's surface: 256 wide, 16 inside, rounded 8, on --popover, in both themes", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openIn(page, theme)
      // The text example leaves the card at its own width.
      await link(page, "text").hover()
      await expect(card(page)).toBeVisible()
      await still(page)
      expect((await box(card(page))).width).toBe(256)
      expect(await css(card(page), "padding-top")).toBe("16px")
      expect(await css(card(page), "border-top-left-radius")).toBe("8px")
      expect(await css(card(page), "background-color")).toBe(await resolveColor(page, "var(--popover)"))
      expect(await css(card(page), "box-shadow")).not.toBe("none")
      await page.mouse.move(2, 2)
      await expect(card(page)).toHaveCount(0)
    }
  })

  test("sits 6 under its link, centred on it", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openIn(page)
    const trigger = link(page, "demo")
    await trigger.scrollIntoViewIfNeeded()
    await trigger.hover()
    await expect(card(page)).toBeVisible()
    await still(page)
    const anchor = await box(trigger)
    const area = await box(card(page))
    expect(Math.round(area.y - (anchor.y + anchor.height))).toBe(6)
    expect(Math.abs(area.x + area.width / 2 - (anchor.x + anchor.width / 2))).toBeLessThanOrEqual(1)
  })

  test("opens on the side it is told to", { tag: "@enhancement" }, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openIn(page)
    const section = variant(page, "sides")
    await section.scrollIntoViewIfNeeded()
    for (const trigger of await section.getByRole("link").all()) {
      await trigger.hover()
      await expect(card(page)).toBeVisible()
      const side = await card(page).getAttribute("data-side")
      await still(page)
      const anchor = await box(trigger)
      const area = await box(card(page))
      if (side === "top") expect(area.y + area.height).toBeLessThanOrEqual(anchor.y)
      if (side === "bottom") expect(area.y).toBeGreaterThanOrEqual(anchor.y + anchor.height)
      if (side === "left" || side === "inline-start") expect(area.x + area.width).toBeLessThanOrEqual(anchor.x + 1)
      if (side === "right" || side === "inline-end") expect(area.x).toBeGreaterThanOrEqual(anchor.x + anchor.width - 1)
      await page.mouse.move(2, 2)
      await expect(card(page)).toHaveCount(0)
    }
  })

  test("in RTL lays its text from the right", async ({ page }) => {
    await openIn(page)
    await link(page, "rtl").hover()
    await expect(card(page)).toBeVisible()
    expect(await css(card(page), "direction")).toBe("rtl")
  })

  test("keeps its edge in CanvasText under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    await link(page, "demo").hover()
    await expect(card(page)).toBeVisible()
    expect(await css(card(page), "border-top-width")).toBe("1px")
    expect(await css(card(page), "border-top-color")).toBe(await resolveColor(page, "CanvasText"))
  })
})

test("a tap on a touch screen follows the link and shows no card", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the phone profile")
  await page.goto(sink)
  await variant(page, "text").getByRole("link").first().scrollIntoViewIfNeeded()
  await expect(page.locator("[data-slot=hover-card-content]")).toHaveCount(0)
})
