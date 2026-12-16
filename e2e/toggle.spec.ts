import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Toggle in a real browser, what jsdom cannot do or measure: sizes and the square
// icon toggle, the fills off, on, under the pointer and pressed in both themes, the
// filled icon, disabled, forced colors under the pointer, RTL and 320px. The rest of
// its list is in tests/toggle.test.tsx.

const sink = "/fixtures/toggle/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

/** A colour once the 150ms transition has run out, never one in between. */
async function settled(locator: Locator, property: string) {
  await locator.evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)))
  return css(locator, property)
}

/** A fill as the browser computes background-color: a color-mix token reads as oklab there and as lab in color. */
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

test.describe("Toggle", () => {
  test("an icon toggle is square at every size, 28 · 32 · 36 · 40", async ({ page }) => {
    await openSink(page)
    const sizes = []
    for (const t of await variant(page, "sizes").getByRole("button").all()) {
      const b = await box(t)
      if ((await t.innerText()).trim() === "") sizes.push([b.width, b.height])
    }
    expect(sizes).toEqual([
      [28, 28],
      [32, 32],
      [36, 36],
      [40, 40],
    ])
  })

  for (const theme of ["light", "dark"] as const) {
    test(`off fills --accent under the pointer; on is pressed in and darkens a step when pressed again · ${theme}`, async ({ page, isMobile }) => {
      test.skip(isMobile, "no hover on touch")
      await openSink(page, theme)
      const pin = variant(page, "demo").getByRole("button", { name: "Pin to top" })
      await pin.hover()
      expect(await settled(pin, "background-color")).toBe(await resolveFill(page, "var(--accent)"))
      const bold = variant(page, "demo").getByRole("button", { name: "Bold" })
      await page.mouse.move(0, 0)
      expect(await settled(bold, "background-color")).toBe(await resolveFill(page, "var(--secondary-active)"))
      await bold.hover()
      expect(await settled(bold, "background-color"), "hover on an on toggle changes nothing").toBe(await resolveFill(page, "var(--secondary-active)"))
      await page.mouse.down()
      expect(await settled(bold, "background-color")).toBe(await resolveFill(page, "var(--toggle-active)"))
      await page.mouse.up()
    })
  }

  test("fill fills the icon only while on", { tag: "@enhancement" }, async ({ page }) => {
    await openSink(page)
    const bookmark = variant(page, "item state").getByRole("button", { name: "Bookmark" })
    const path = bookmark.locator("svg *").first()
    expect(await css(path, "fill")).not.toBe("none")
    await bookmark.click()
    await expect(bookmark).toHaveAttribute("aria-pressed", "false")
    expect(await css(path, "fill")).toBe("none")
  })

  test("disabled fades to 60%, points not-allowed, stays in reach and never changes", { tag: "@enhancement" }, async ({ page }) => {
    await openSink(page)
    const lock = variant(page, "disabled").getByRole("button")
    expect(await css(lock, "opacity")).toBe("0.6")
    expect(await css(lock, "cursor")).toBe("not-allowed")
    await lock.click({ force: true })
    await expect(lock).toHaveAttribute("aria-pressed", "false")
  })

  test("in forced colors an on toggle keeps Highlight under the pointer and pressed, in every variant", { tag: "@enhancement" }, async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium" || isMobile, "forced colors emulation is Chromium only; a phone has no pointer")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const highlight = await resolveColor(page, "Highlight")
    for (const name of ["Default on", "Outline on", "Ghost on"]) {
      const toggle = variant(page, "pressed in every variant").getByRole("button", { name })
      await page.mouse.move(0, 0)
      expect(await settled(toggle, "background-color"), `${name} at rest`).toBe(highlight)
      await toggle.hover()
      expect(await settled(toggle, "background-color"), `${name} under the pointer`).toBe(highlight)
      await page.mouse.down()
      expect(await settled(toggle, "background-color"), `${name} pressed`).toBe(highlight)
      await page.mouse.up()
      await toggle.click()
      await toggle.click()
    }
    const off = variant(page, "pressed in every variant").getByRole("button", { name: "Disabled on" })
    await off.hover({ force: true })
    expect(await settled(off, "background-color"), "disabled and on").toBe(await resolveColor(page, "Canvas"))
    expect(await settled(off, "color"), "disabled and on").toBe(await resolveColor(page, "GrayText"))
  })

  test("the controlled toggle reports each change", async ({ page }) => {
    await openSink(page)
    await variant(page, "controlled").getByRole("button").click()
    await expect(page.getByTestId("controlled-pressed")).toHaveText("true")
  })

  test("in RTL the icon sits at the start, the right", async ({ page }) => {
    await openSink(page)
    const t = variant(page, "rtl").getByRole("button")
    expect((await box(t.locator("svg"))).x).toBeGreaterThan((await box(t)).x + (await box(t)).width / 2)
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
