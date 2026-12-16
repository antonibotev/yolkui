import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Textarea in a real browser, what jsdom cannot do or measure: its height and growth,
// rows, the resize handle, focus, hover, invalid, read-only, disabled, 16px on phones,
// forced colors, RTL and 320px. The rest of its list is in tests/textarea.test.tsx.

const sink = "/fixtures/textarea/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const height = async (locator: Locator) => (await locator.boundingBox())!.height

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Textarea", () => {
  test("starts 80px tall, grows with each line typed, and resizes only up and down", async ({ page }) => {
    await openSink(page)
    const field = variant(page, "controlled").getByRole("textbox")
    expect(await height(field)).toBe(80)
    await field.fill("one\ntwo\nthree\nfour\nfive\nsix")
    await expect.poll(() => height(field)).toBeGreaterThan(80)
    expect(await css(field, "resize")).toBe("vertical")
  })

  test("rows=6 starts six lines tall, and still grows past them", { tag: "@enhancement" }, async ({ page }) => {
    await openSink(page)
    const field = variant(page, "rows").getByRole("textbox")
    const line = parseFloat(await css(field, "line-height"))
    expect(await height(field)).toBe(6 * line + 16)
    await field.fill(Array.from({ length: 10 }, (_, i) => `line ${i + 1}`).join("\n"))
    await expect.poll(() => height(field)).toBeGreaterThan(6 * line + 16)
  })

  test("a click shows the close outline: 2px, -1px offset, --ring", async ({ page }) => {
    await openSink(page)
    const field = variant(page, "demo").getByRole("textbox")
    await field.click()
    expect(await css(field, "outline-style")).toBe("solid")
    expect(await css(field, "outline-width")).toBe("2px")
    expect(await css(field, "outline-offset")).toBe("-1px")
    expect(await css(field, "outline-color")).toBe(await resolveColor(page, "var(--ring)"))
  })

  for (const theme of ["light", "dark"] as const) {
    test(`under the pointer the ring darkens, never on a read-only or disabled field · ${theme}`, async ({ page, isMobile }) => {
      test.skip(isMobile, "no hover on touch")
      await openSink(page, theme)
      const field = variant(page, "demo").getByRole("textbox")
      const rest = await css(field, "box-shadow")
      await field.hover()
      expect(await css(field, "box-shadow")).not.toBe(rest)
      for (const name of ["Terms", "Notes"]) {
        const other = variant(page, "states").getByRole("textbox", { name })
        const before = await css(other, "box-shadow")
        await other.hover({ force: true })
        expect(await css(other, "box-shadow"), name).toBe(before)
      }
    })
  }

  test("invalid rings in --destructive, and its outline turns red on focus", async ({ page }) => {
    await openSink(page)
    const field = variant(page, "states").getByRole("textbox", { name: "Message" })
    const red = await resolveColor(page, "var(--destructive)")
    expect(await css(field, "box-shadow")).toContain(red)
    await field.focus()
    expect(await css(field, "outline-color")).toBe(red)
  })

  test("read-only sits on --muted at full strength, disabled fades to 60% and points not-allowed", async ({ page }) => {
    await openSink(page)
    const terms = variant(page, "states").getByRole("textbox", { name: "Terms" })
    expect(await css(terms, "background-color")).toBe(await resolveColor(page, "var(--muted)"))
    expect(await css(terms, "opacity")).toBe("1")
    const notes = variant(page, "states").getByRole("textbox", { name: "Notes" })
    expect(await css(notes, "opacity")).toBe("0.6")
    expect(await css(notes, "cursor")).toBe("not-allowed")
  })

  test("the controlled field reports each key", async ({ page }) => {
    await openSink(page)
    // Typed again until React has hydrated: on a slow runner the first fill can land in
    // the server's HTML before React listens.
    await expect(async () => {
      await variant(page, "controlled").getByRole("textbox").fill("Hello")
      await expect(page.getByTestId("controlled-count")).toHaveText("5", { timeout: 1000 })
    }).toPass()
  })

  test("text is 16px on a phone and 14px from md up", async ({ page }) => {
    await openSink(page)
    const field = variant(page, "demo").getByRole("textbox")
    await page.setViewportSize({ width: 390, height: 800 })
    expect(await css(field, "font-size")).toBe("16px")
    await page.setViewportSize({ width: 1024, height: 800 })
    expect(await css(field, "font-size")).toBe("14px")
  })

  test("in forced colors it keeps a CanvasText edge, and a disabled one turns GrayText at full strength", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    expect(await css(variant(page, "demo").getByRole("textbox"), "border-top-style")).toBe("solid")
    const notes = variant(page, "states").getByRole("textbox", { name: "Notes" })
    expect(await css(notes, "border-top-color")).toBe(await resolveColor(page, "GrayText"))
    expect(await css(notes, "opacity")).toBe("1")
  })

  test("in RTL the text starts at the right", async ({ page }) => {
    await openSink(page)
    const field = variant(page, "rtl").getByRole("textbox")
    expect(await css(field, "direction")).toBe("rtl")
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
