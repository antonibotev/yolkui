import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Badge in a real browser, what jsdom cannot do or measure: heights and the icon side's
// padding, the 12px icon, a long label's ellipsis, the count's round shape, a link's
// hover and focus, RTL, forced colors and 320px. The rest of its list is in
// tests/badge.test.tsx.

const sink = "/fixtures/badge/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Badge", () => {
  test("sm is 18 high, default 22, a count 20 and at least round", async ({ page }) => {
    await openSink(page)
    const badges = await variant(page, "sizes").locator("[data-slot=badge]").all()
    expect((await box(badges[0])).height).toBe(18)
    expect((await box(badges[1])).height).toBe(22)
    for (const count of await variant(page, "sizes").locator("[data-slot=badge][data-size=count]").all()) {
      const b = await box(count)
      expect(b.height).toBe(20)
      expect(b.width).toBeGreaterThanOrEqual(20)
    }
  })

  test("an icon is 12px and its side is 1px tighter than the text side", async ({ page }) => {
    await openSink(page)
    const verified = variant(page, "icons").locator("[data-slot=badge]").filter({ hasText: "Verified" })
    const icon = await box(verified.locator("svg"))
    expect([icon.width, icon.height]).toEqual([12, 12])
    expect(await css(verified, "padding-inline-start")).toBe("7px")
    expect(await css(verified, "padding-inline-end")).toBe("8px")
  })

  test("a long label ends in an ellipsis inside its box", async ({ page }) => {
    await openSink(page)
    const long = variant(page, "icons").locator("[data-slot=badge]").filter({ hasText: "Quarterly" })
    const label = long.locator("span").first()
    expect(await css(label, "text-overflow")).toBe("ellipsis")
    expect(await label.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
    const frame = await box(long.locator(".."))
    expect((await box(long)).width).toBeLessThanOrEqual(frame.width)
  })

  for (const theme of ["light", "dark"] as const) {
    test(`a plain badge never reacts to the pointer; a link badge darkens on hover and shows the focus outline · ${theme}`, async ({ page, isMobile }) => {
      await openSink(page, theme)
      const plain = variant(page, "tones").locator("[data-slot=badge]").first()
      expect(await css(plain, "cursor")).not.toBe("pointer")
      const released = variant(page, "link").getByRole("link", { name: "Released" })
      const rest = await css(released, "background-color")
      if (!isMobile) {
        await released.hover()
        await expect.poll(() => css(released, "background-color")).not.toBe(rest)
        await page.mouse.move(0, 0)
        const before = await css(plain, "background-color")
        await plain.hover()
        expect(await css(plain, "background-color")).toBe(before)
      }
      await released.focus()
      await page.keyboard.press("Shift+Tab")
      await page.keyboard.press("Tab")
      expect(await css(released, "outline-style")).toBe("solid")
      expect(await css(released, "outline-color")).toBe(await resolveColor(page, "var(--ring)"))
    })
  }

  test("a disabled badge button fades and never lights up", async ({ page, isMobile }) => {
    await openSink(page)
    const closed = variant(page, "as a button").getByRole("button", { name: "Filter: closed" })
    expect(await css(closed, "opacity")).toBe("0.6")
    test.skip(isMobile, "no hover on touch")
    const rest = await css(closed, "background-color")
    await closed.hover({ force: true })
    expect(await css(closed, "background-color")).toBe(rest)
  })

  test("in RTL the icon sits at the start, the right", async ({ page }) => {
    await openSink(page)
    const badge = variant(page, "rtl").locator("[data-slot=badge]")
    const b = await box(badge)
    expect((await box(badge.locator("svg"))).x).toBeGreaterThan(b.x + b.width / 2)
  })

  test("in forced colors every badge keeps a CanvasText edge and the dot stays CanvasText", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const text = await resolveColor(page, "CanvasText")
    for (const badge of await variant(page, "tones").locator("[data-slot=badge]").all()) {
      expect(await css(badge, "border-top-color")).toBe(text)
    }
    expect(await css(variant(page, "tones").locator("[data-slot=badge-dot]").first(), "background-color")).toBe(text)
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
