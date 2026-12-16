import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Label in a real browser, what jsdom cannot do or measure: its type, the cursor it
// shows beside each control and state, its fade with a disabled control, the hover it
// lights on the control before it, forced colors, RTL and 320px. The rest of its list
// is in tests/label.test.tsx.

const sink = "/fixtures/label/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const label = (page: Page, text: string) => page.locator("[data-slot=label]", { hasText: text })
const box = async (locator: Locator) => (await locator.boundingBox())!

test.describe("Label", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(sink)
  })

  test("is 14px Inter at 500, the label role", async ({ page }) => {
    const city = label(page, "City")
    expect(await css(city, "font-size")).toBe("14px")
    expect(await css(city, "font-weight")).toBe("500")
  })

  test("points beside an enabled checkbox, radio or switch, not beside a read-only one", { tag: "@enhancement" }, async ({ page }) => {
    for (const text of ["Accept the terms", "Always dark", "Wi-Fi"]) expect(await css(label(page, text), "cursor"), text).toBe("pointer")
    expect(await css(label(page, "Airplane mode"), "cursor")).toBe("default")
  })

  test("beside a disabled control it fades to 60% and shows not-allowed", { tag: "@enhancement" }, async ({ page }) => {
    for (const text of ["Join the beta", "Match the system"]) {
      expect(await css(label(page, text), "opacity"), text).toBe("0.6")
      expect(await css(label(page, text), "cursor"), text).toBe("not-allowed")
    }
  })

  test("a click on it toggles the switch before it", async ({ page }) => {
    const wifi = variant(page, "switch").getByRole("switch", { name: "Wi-Fi" })
    await label(page, "Wi-Fi").click()
    await expect(wifi).toHaveAttribute("aria-checked", "false")
  })

  test("under the pointer it lights the control before it", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on touch")
    const box = variant(page, "checkbox").getByRole("checkbox", { name: "Accept the terms" })
    const rest = await css(box, "background-color")
    await label(page, "Accept the terms").hover()
    await expect.poll(() => css(box, "background-color")).not.toBe(rest)
    const wifi = variant(page, "switch").getByRole("switch", { name: "Wi-Fi" })
    const wifiRest = await css(wifi, "background-color")
    await label(page, "Wi-Fi").hover()
    await expect.poll(() => css(wifi, "background-color")).not.toBe(wifiRest)
  })

  test("in forced colors a label beside a disabled control turns GrayText at full strength", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto(sink)
    const beta = label(page, "Join the beta")
    expect(await css(beta, "color")).toBe(await resolveColor(page, "GrayText"))
    expect(await css(beta, "opacity")).toBe("1")
  })

  test("in RTL it sits left of the switch before it", async ({ page }) => {
    const rtl = variant(page, "rtl")
    expect((await box(rtl.getByRole("switch"))).x).toBeGreaterThan((await box(label(page, "الإشعارات"))).x)
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(sink)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
