import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Alert in a real browser, what jsdom cannot do or measure: heights and insets, where
// the × sits, the auto layout by the alert's own width, the colours of the plain and
// subtle looks and of a button on a tint under the pointer, focus after the ×, RTL,
// forced colors and 320px. The rest of its list is in tests/alert.test.tsx.

const sink = "/fixtures/alert/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const alertIn = (scope: Locator) => scope.locator("[data-slot=alert]")

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

/** A colour once the transition has run out. */
async function settled(locator: Locator, property: string) {
  await locator.evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)))
  return css(locator, property)
}

function resolveFill(page: Page, value: string) {
  return page.evaluate((v) => {
    const probe = document.createElement("div")
    probe.style.backgroundColor = v
    document.body.append(probe)
    const out = getComputedStyle(probe).backgroundColor
    probe.remove()
    return out
  }, value)
}

test.describe("Alert", () => {
  test("a title and a line are 66 high, one line 44; the icon sits 16 in from the start", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone's width wraps the text")
    await openSink(page)
    const demo = alertIn(variant(page, "demo"))
    expect((await box(demo)).height).toBe(66)
    const one = alertIn(variant(page, "one line with a close"))
    expect((await box(one)).height).toBe(44)
    const icon = await box(demo.locator("svg").first())
    expect(icon.x - (await box(demo)).x).toBe(16)
    expect(icon.width).toBe(16)
  })

  test("alone, the × sits 6 from the top and the end; beside an action, centred on it and 12 from the end", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone stacks the action")
    await openSink(page)
    const one = alertIn(variant(page, "one line with a close"))
    const a = await box(one)
    const close = await box(one.getByRole("button", { name: "Close" }))
    expect(close.y - a.y).toBe(6)
    expect(a.x + a.width - (close.x + close.width)).toBe(6)

    const withAction = alertIn(variant(page, "subtle action")).first()
    const w = await box(withAction)
    const action = await box(withAction.getByRole("button", { name: "Restart" }))
    const x = await box(withAction.getByRole("button", { name: "Close" }))
    expect(Math.abs(action.y + action.height / 2 - (x.y + x.height / 2))).toBeLessThanOrEqual(0.5)
    expect(w.x + w.width - (x.x + x.width)).toBe(12)
    expect(x.x - (action.x + action.width)).toBe(4)
  })

  test("auto layout: under 384px of its own width the button goes under the text, wider it stands beside it", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 })
    await openSink(page)
    const [narrow, wide] = await alertIn(variant(page, "narrow")).all()
    const nText = await box(narrow.locator("[data-slot=alert-description]"))
    const nButton = await box(narrow.getByRole("button", { name: "Restart" }))
    expect(nButton.y).toBeGreaterThan(nText.y + nText.height)
    const wText = await box(wide.locator("[data-slot=alert-description]"))
    const wButton = await box(wide.getByRole("button", { name: "Restart" }))
    expect(wButton.x).toBeGreaterThan(wText.x + wText.width)
  })

  for (const theme of ["light", "dark"] as const) {
    test(`plain is the card with the tone's text; subtle is the tone's tint · ${theme}`, async ({ page }) => {
      await openSink(page, theme)
      const plain = alertIn(variant(page, "tones")).filter({ hasText: "Payment failed" })
      expect(await css(plain, "background-color")).toBe(await resolveFill(page, "var(--card)"))
      expect(await css(plain.locator("[data-slot=alert-title]"), "color")).toBe(await resolveColor(page, "var(--destructive-subtle-foreground)"))
      const subtle = alertIn(variant(page, "subtle")).filter({ hasText: "Payment failed" })
      expect(await css(subtle, "background-color")).toBe(await resolveFill(page, "var(--destructive-subtle)"))
    })

    test(`on a tint the secondary button and the × hover in the alert's own colour, never gray · ${theme}`, async ({ page, isMobile }) => {
      test.skip(isMobile, "no hover on touch")
      await openSink(page, theme)
      const info = alertIn(variant(page, "subtle action")).first()
      const restart = info.getByRole("button", { name: "Restart" })
      const tintedSecondary = await info.evaluate((el) => {
        const probe = document.createElement("div")
        probe.style.backgroundColor = "var(--secondary)"
        el.querySelector("[data-slot=alert-action]")!.append(probe)
        const out = getComputedStyle(probe).backgroundColor
        probe.remove()
        return out
      })
      await page.mouse.move(0, 0)
      expect(await settled(restart, "background-color")).toBe(tintedSecondary)
      expect(tintedSecondary).not.toBe(await resolveFill(page, "var(--secondary)"))
      const close = info.getByRole("button", { name: "Close" })
      await close.hover()
      expect(await settled(close, "background-color")).not.toBe(await resolveFill(page, "var(--accent)"))
    })
  }

  test("the × hides the alert and focus moves to what comes after it", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openSink(page)
    const section = variant(page, "one line with a close")
    const close = section.getByRole("button", { name: "Close" })
    await close.focus()
    await page.keyboard.press("Enter")
    await expect(alertIn(section)).toHaveCount(0)
    await expect(section.getByRole("button", { name: "After the alert" })).toBeFocused()
  })

  test("a link in the text keeps its colour and thickens its underline under the pointer", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on touch")
    await openSink(page)
    const link = alertIn(variant(page, "link")).getByRole("link").first()
    const color = await css(link, "color")
    const before = await css(link, "text-decoration-thickness")
    await link.hover()
    await expect.poll(() => css(link, "text-decoration-thickness")).not.toBe(before)
    expect(await css(link, "color")).toBe(color)
  })

  test("in RTL the icon is at the right and the × at the left", async ({ page }) => {
    await openSink(page)
    const rtl = alertIn(variant(page, "rtl"))
    const a = await box(rtl)
    const icon = await box(rtl.locator("svg").first())
    const close = await box(rtl.getByRole("button", { name: "إغلاق" }))
    expect(icon.x).toBeGreaterThan(a.x + a.width / 2)
    expect(close.x).toBeLessThan(a.x + a.width / 2)
  })

  test("in forced colors every alert keeps a CanvasText border", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const text = await resolveColor(page, "CanvasText")
    for (const alert of await page.locator("[data-slot=alert]").all()) {
      expect(await css(alert, "border-top-color")).toBe(text)
      expect(await css(alert, "border-top-width")).toBe("1px")
    }
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
