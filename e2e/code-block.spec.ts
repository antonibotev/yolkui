import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Code Block in a real browser, what jsdom cannot do or measure: sizes, the copy button
// with a real clipboard, floating actions under the pointer, scrolling by keyboard,
// wrapping, line numbers that a selection skips, RTL, forced colors and 320px. The
// rest of its list is in tests/code-block.test.tsx.

const sink = "/fixtures/code-block/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

const block = (page: Page, name: string) => variant(page, name).locator("[data-slot=code-block]").first()

test.describe("Code Block", () => {
  test("draws the block on --card rounded 8, a 40px header, and code at 14 on a 24 line with 12 and 16 around", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openIn(page, theme)
      const demo = block(page, "demo")
      expect(await css(demo, "background-color")).toBe(await resolveColor(page, "var(--card)"))
      expect(await css(demo, "border-top-left-radius")).toBe("8px")
      expect((await box(demo.locator("[data-slot=code-block-header]"))).height).toBe(40)
      const content = demo.locator("[data-slot=code-block-content]")
      expect(await css(content, "font-size")).toBe("14px")
      expect(await css(content, "line-height")).toBe("24px")
      expect(await css(content, "padding-top")).toBe("12px")
      expect(await css(content, "padding-inline-start")).toBe("16px")
      expect(await css(content, "font-family")).toMatch(/mono/i)
    }
  })

  test("at size sm sets code at 12 on a 20 line under a 32px header", async ({ page }) => {
    await openIn(page)
    const small = block(page, "size")
    expect((await box(small.locator("[data-slot=code-block-header]"))).height).toBe(32)
    const content = small.locator("[data-slot=code-block-content]")
    expect(await css(content, "font-size")).toBe("12px")
    expect(await css(content, "line-height")).toBe("20px")
  })

  test("copies the code to the clipboard, shows a check and says Copied, keeping its name", async ({ page, browserName, context }) => {
    test.skip(browserName !== "chromium", "clipboard permissions are Chromium's")
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await openIn(page)
    const demo = block(page, "demo")
    const copy = demo.getByRole("button", { name: "Copy" })
    expect((await box(copy)).height).toBe(28)
    await copy.click()
    await expect(copy).toHaveAttribute("data-copied", "")
    await expect(demo.locator("[data-slot=code-block-copy-status]")).toHaveText("Copied")
    await expect(copy).toHaveAccessibleName("Copy")
    const text = await page.evaluate(() => navigator.clipboard.readText())
    expect(text).toContain("export async function GET()")
    await expect(copy).not.toHaveAttribute("data-copied", "", { timeout: 4000 })
  })

  test("hides floating actions until the pointer or the keyboard is in the block", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "a touch screen always shows them")
    await openIn(page)
    const floating = block(page, "floating actions")
    const actions = floating.locator("[data-slot=code-block-actions]")
    await page.mouse.move(2, 2)
    expect(await css(actions, "opacity")).toBe("0")
    await floating.hover()
    expect(await css(actions, "opacity")).toBe("1")
    await page.mouse.move(2, 2)
    await floating.getByRole("button", { name: "Copy" }).focus()
    expect(await css(actions, "opacity")).toBe("1")
    expect(await css(actions, "position")).toBe("absolute")
  })

  test("is a keyboard stop that scrolls its long code, the outline on the whole block", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const tall = block(page, "height")
    const content = tall.locator("[data-slot=code-block-content]")
    await expect(content).toHaveAttribute("tabindex", "0")
    expect(await content.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
    await content.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(content).toBeFocused()
    expect(await css(tall, "outline-style")).toBe("solid")
    expect(await css(tall, "outline-width")).toBe("2px")
    await page.keyboard.press("ArrowDown")
    await expect.poll(() => content.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  })

  test("scrolls a long line sideways, and breaks it at the edge with wrap", async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 720 })
    await openIn(page)
    const wrapped = block(page, "wrap").locator("[data-slot=code-block-content]")
    expect(await wrapped.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
    expect(await css(wrapped.locator("code").first(), "white-space")).toMatch(/pre-wrap|break-spaces/)
  })

  test("numbers its lines beside the code, from startLine, where a selection does not take them", async ({ page }) => {
    await openIn(page)
    const numbered = block(page, "line numbers")
    const line = numbered.locator("[data-slot=code-block-line]").first()
    const number = await line.evaluate((el) => getComputedStyle(el, "::before").content)
    expect(number).toContain("counter(line)")
    await expect(line).not.toContainText(/^1\s/)
    const start = block(page, "start line").locator("[data-slot=code-block-code], [data-slot=code-block-content]").first()
    expect(await start.evaluate((el) => getComputedStyle(el).counterReset + getComputedStyle(el).counterSet)).toMatch(/line \d+/)
  })

  test("fills an added and a removed line across the whole block", async ({ page }) => {
    await openIn(page)
    const diff = block(page, "diff")
    const area = await box(diff)
    const fills = new Set<string>()
    for (const line of await diff.locator("[data-slot=code-block-line][data-variant], [data-slot=code-block-line][data-line]").all()) {
      const fill = await css(line, "background-color")
      if (fill === "rgba(0, 0, 0, 0)") continue
      fills.add(fill)
      expect(Math.round((await box(line)).width)).toBe(Math.round(area.width))
    }
    expect(fills.size).toBeGreaterThanOrEqual(2)
  })

  test("keeps code left to right inside right-to-left text", async ({ page }) => {
    await openIn(page)
    expect(await css(block(page, "rtl").locator("[data-slot=code-block-content]"), "direction")).toBe("ltr")
  })

  test("keeps the block's edge in CanvasText under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    expect(await css(block(page, "demo"), "border-top-width")).toBe("1px")
    expect(await css(block(page, "demo"), "border-top-color")).toBe(await resolveColor(page, "CanvasText"))
  })

  test("at 320px the page does not scroll sideways: long lines scroll inside the block", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
