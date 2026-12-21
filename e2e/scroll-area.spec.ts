import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Scroll Area in a real browser, where everything that moves is: the bar that shows
// only while in use, its thumb, the wheel and the keyboard, the named box as a Tab
// stop, the fade at each end, both bars and their corner, RTL and forced colors.
// tests/scroll-area.test.tsx covers the structure.

const sink = "/fixtures/scroll-area/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

const viewport = (page: Page, name: string) => variant(page, name).locator("[data-slot=scroll-area-viewport]")
const bar = (page: Page, name: string, orientation = "vertical") =>
  variant(page, name).locator(`[data-slot=scroll-area-scrollbar][data-orientation=${orientation}]`)

test.describe("Scroll Area", () => {
  test("hides its bar at rest and shows it while the wheel scrolls, then hides it again", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no wheel")
    await openIn(page)
    const box_ = viewport(page, "demo")
    await box_.scrollIntoViewIfNeeded()
    const scrollbar = bar(page, "demo")
    expect(await css(scrollbar, "opacity")).toBe("0")
    await page.mouse.move(5, 5)
    const area = await box(box_)
    await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2)
    await page.mouse.wheel(0, 120)
    await expect.poll(() => box_.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
    await expect.poll(() => css(scrollbar, "opacity")).toBe("1")
    await page.mouse.move(5, 5)
    await expect.poll(() => css(scrollbar, "opacity"), { timeout: 3000 }).toBe("0")
  })

  test("draws a 6px thumb in a 10px lane, round, sized to how much of the content shows", async ({ page }) => {
    await openIn(page)
    const scrollbar = bar(page, "both")
    expect((await box(scrollbar)).width).toBe(10)
    const thumb = scrollbar.locator("[data-slot=scroll-area-thumb]")
    const thumbBox = await box(thumb)
    expect(thumbBox.width).toBe(6)
    expect(parseFloat(await css(thumb, "border-top-left-radius"))).toBeGreaterThanOrEqual(3)
    const ratio = await viewport(page, "both").evaluate((el) => el.clientHeight / el.scrollHeight)
    const lane = await box(scrollbar)
    expect(thumbBox.height / lane.height).toBeCloseTo(ratio, 1)
  })

  test("keeps both bars in view with scrollbars=\"always\", meeting at a corner", async ({ page }) => {
    await openIn(page)
    expect(await css(bar(page, "both"), "opacity")).toBe("1")
    const across = bar(page, "both", "horizontal")
    expect(await css(across, "opacity")).toBe("1")
    expect((await box(across)).height).toBe(10)
    await expect(variant(page, "both").locator("[data-slot=scroll-area-corner]")).toHaveCount(1)
  })

  test("moves the content as the thumb is dragged", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone scrolls by touch")
    await openIn(page)
    const box_ = viewport(page, "both")
    await box_.scrollIntoViewIfNeeded()
    const thumb = await box(bar(page, "both").locator("[data-slot=scroll-area-thumb]"))
    await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2)
    await page.mouse.down()
    await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2 + 40, { steps: 4 })
    await page.mouse.up()
    await expect.poll(() => box_.evaluate((el) => el.scrollTop)).toBeGreaterThan(20)
  })

  test("is a named Tab stop that the arrow keys scroll, its outline inside the box", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openIn(page)
    const box_ = viewport(page, "demo")
    await expect(box_).toHaveAttribute("role", "region")
    await expect(box_).toHaveAccessibleName("Versions")
    await box_.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(box_).toBeFocused()
    expect(await css(box_, "outline-style")).toBe("solid")
    expect(await css(box_, "outline-offset")).toBe("-2px")
    await page.keyboard.press("ArrowDown")
    await expect.poll(() => box_.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
    expect(await css(box_, "overscroll-behavior-y")).toBe("contain")
  })

  test("scrolls sideways with a horizontal bar under the content", async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 720 })
    await openIn(page)
    const box_ = viewport(page, "horizontal")
    expect(await box_.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
    await box_.evaluate((el) => el.scrollTo(80, 0))
    expect(await box_.evaluate((el) => el.scrollLeft)).toBe(80)
    const across = await box(bar(page, "horizontal", "horizontal"))
    const area = await box(box_)
    expect(Math.round(across.y + across.height)).toBeLessThanOrEqual(Math.round(area.y + area.height))
  })

  test("fades the text toward an edge that hides more: none at the top until it scrolls", { tag: "@enhancement" }, async ({ page }) => {
    await openIn(page)
    const box_ = viewport(page, "fade")
    const start = () => box_.evaluate((el) => getComputedStyle(el).getPropertyValue("--scroll-area-overflow-y-start").trim())
    expect(parseFloat((await start()) || "0")).toBe(0)
    expect(await css(box_, "mask-image")).not.toBe("none")
    await box_.evaluate((el) => el.scrollTo(0, 30))
    await expect.poll(async () => parseFloat((await start()) || "0")).toBe(30)
  })

  test("in RTL puts the bar at the left edge", async ({ page }) => {
    await openIn(page)
    const area = await box(viewport(page, "rtl"))
    const scrollbar = await box(bar(page, "rtl"))
    expect(scrollbar.x - area.x).toBeLessThan(4)
  })

  test("draws the thumb in CanvasText under forced colors, always in view", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const thumb = bar(page, "both").locator("[data-slot=scroll-area-thumb]")
    expect(await css(thumb, "background-color")).toBe(await resolveColor(page, "CanvasText"))
  })

  test("at 320px the page does not scroll sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
