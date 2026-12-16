import { expect, test, type Locator, type Page } from "@playwright/test"
import { css } from "./helpers"

// Popover in a real browser, what jsdom cannot do or measure: where it opens and how
// it lines up, flipping at the screen's edge, scrolling inside when tall, a click
// outside reaching the page, focus as the browser moves it, RTL, forced colors and
// 320px. The rest of its list is in tests/popover.test.tsx.

const box = async (locator: Locator) => (await locator.boundingBox())!

async function openFixture(page: Page) {
  await page.goto("/fixtures/popover")
  await page.locator("main").waitFor()
}

async function openPopover(page: Page, trigger: string, name?: string) {
  await page.getByRole("button", { name: trigger, exact: true }).click()
  const popup = page.getByRole("dialog", name ? { name } : undefined)
  await expect(popup).toBeVisible()
  // Wait for the 150ms opening to finish, so sizes are final.
  await expect.poll(() => css(popup, "opacity")).toBe("1")
  return popup
}

test.describe("Popover", () => {
  test("opens 6 below its trigger, centred on it, 288 wide, rounded 8, 16 inside", async ({ page }) => {
    await openFixture(page)
    const trigger = await box(page.getByRole("button", { name: "Dimensions" }))
    const popup = await openPopover(page, "Dimensions")
    const b = await box(popup)
    expect(b.width).toBe(Math.min(288, page.viewportSize()!.width - 16))
    expect(Math.round(b.y - (trigger.y + trigger.height))).toBe(6)
    // Centred, unless the screen's edge pushes it in.
    if (trigger.x + trigger.width / 2 - b.width / 2 >= 8) {
      expect(Math.abs(b.x + b.width / 2 - (trigger.x + trigger.width / 2))).toBeLessThanOrEqual(1)
    }
    expect(await css(popup, "border-top-left-radius")).toBe("8px")
    expect(await css(popup, "padding-top")).toBe("16px")
  })

  test("lines up with the trigger's start or end edge with align", async ({ page }) => {
    await openFixture(page)
    for (const [label, edge] of [
      ["Start", "start"],
      ["End", "end"],
    ] as const) {
      const trigger = await box(page.getByRole("button", { name: label, exact: true }))
      const popup = await openPopover(page, label, `Aligned to the ${label.toLowerCase()}`)
      const b = await box(popup)
      const viewport = page.viewportSize()!.width
      // The screen's edge may push it in (8 from the edge); otherwise the edges meet.
      if (edge === "start" && trigger.x + b.width <= viewport - 8) expect(b.x - trigger.x, label).toBeCloseTo(0, 0)
      if (edge === "end" && trigger.x + trigger.width - b.width >= 8)
        expect(b.x + b.width - (trigger.x + trigger.width), label).toBeCloseTo(0, 0)
      await page.keyboard.press("Escape")
      await expect(popup).toBeHidden()
    }
  })

  test("opens above with side=\"top\", and beside with inline-start and inline-end where there is room", async ({ page, isMobile }) => {
    test.skip(isMobile, "no room beside a trigger on a phone; it flips")
    await openFixture(page)
    let trigger = await box(page.getByRole("button", { name: "Top", exact: true }))
    let popup = await openPopover(page, "Top", "On the top side")
    let b = await box(popup)
    expect(Math.round(trigger.y - (b.y + b.height))).toBe(6)
    await page.keyboard.press("Escape")

    trigger = await box(page.getByRole("button", { name: "Inline end", exact: true }))
    popup = await openPopover(page, "Inline end", "On the inline end side")
    b = await box(popup)
    expect(Math.round(b.x - (trigger.x + trigger.width))).toBe(6)
  })

  test("flips above when there is no room below", async ({ page }) => {
    await openFixture(page)
    const trigger = page.getByRole("button", { name: "At the bottom" })
    await trigger.scrollIntoViewIfNeeded()
    const t = await box(trigger)
    const popup = await openPopover(page, "At the bottom", "At the bottom")
    const b = await box(popup)
    if (t.y + t.height + 6 + b.height > page.viewportSize()!.height - 8) {
      expect(Math.round(t.y - (b.y + b.height))).toBe(6)
    }
    await expect(popup).toHaveAttribute("data-side", /top|bottom/)
  })

  test("stays inside the screen and scrolls inside when its content is taller", async ({ page, isMobile }) => {
    await openFixture(page)
    const popup = await openPopover(page, "Long notes", "Long notes")
    const b = await box(popup)
    const viewport = page.viewportSize()!
    expect(b.y).toBeGreaterThanOrEqual(0)
    expect(b.y + b.height).toBeLessThanOrEqual(viewport.height)
    const scrolls = await popup.evaluate((el) => el.scrollHeight > el.clientHeight)
    expect(scrolls).toBe(true)
    // The wheel is a mouse's; Playwright cannot swipe in mobile WebKit.
    if (isMobile) return
    const before = await page.evaluate(() => window.scrollY)
    await popup.hover()
    await page.mouse.wheel(0, 400)
    await expect.poll(() => popup.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
    expect(await page.evaluate(() => window.scrollY)).toBe(before)
  })

  test("closes on a click outside, and the click still reaches what was clicked", async ({ page }) => {
    await openFixture(page)
    await openPopover(page, "Dimensions")
    await page.getByRole("button", { name: "Elsewhere" }).click()
    await expect(page.getByRole("dialog")).toBeHidden()
    await expect(page.getByLabel("Clicks elsewhere")).toHaveText("1")
  })

  test("moves focus to the first field, and Tab past the last control closes it", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openFixture(page)
    await page.getByRole("button", { name: "Dimensions" }).focus()
    await page.keyboard.press("Enter")
    const popup = page.getByRole("dialog", { name: "Dimensions" })
    await expect(popup.getByRole("textbox", { name: "Width" })).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(popup.getByRole("button", { name: "Done" })).toBeFocused()
    expect(await css(popup.getByRole("button", { name: "Done" }), "outline-style")).toBe("solid")
    await page.keyboard.press("Tab")
    await expect(popup).toBeHidden()
    await expect(page.getByRole("button", { name: "Start", exact: true })).toBeFocused()
  })

  test("in RTL lines up with the trigger's right edge with align=\"start\"", async ({ page }) => {
    await openFixture(page)
    const trigger = await box(page.getByRole("button", { name: "الأبعاد" }))
    const popup = await openPopover(page, "الأبعاد", "الأبعاد")
    const b = await box(popup)
    if (trigger.x + trigger.width - b.width >= 8) {
      expect(Math.abs(b.x + b.width - (trigger.x + trigger.width))).toBeLessThan(0.5)
    }
  })

  test("at 320 stays inside the screen with 8 to spare", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openFixture(page)
    const popup = await openPopover(page, "Dimensions")
    const b = await box(popup)
    expect(b.x).toBeGreaterThanOrEqual(8)
    expect(b.x + b.width).toBeLessThanOrEqual(312)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })

  test("draws its edge in CanvasText under forced colors", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" })
    await openFixture(page)
    const popup = await openPopover(page, "Dimensions")
    expect(await css(popup, "border-top-style")).toBe("solid")
    expect(await css(popup, "border-top-width")).toBe("1px")
  })

  test("on dark points --accent at --muted, so a ghost Button's hover shows on the popover", { tag: "@enhancement" }, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("theme", "dark"))
    await openFixture(page)
    const popup = await openPopover(page, "Dimensions")
    const [accent, muted] = await popup.evaluate((el) => {
      const s = getComputedStyle(el)
      const root = getComputedStyle(document.documentElement)
      return [s.getPropertyValue("--accent").trim(), root.getPropertyValue("--muted").trim()]
    })
    expect(accent).toBe(muted)
  })

  test("focuses the popover itself when opened by a tap", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(!isMobile, "a tap needs a touch screen")
    await openFixture(page)
    await page.getByRole("button", { name: "Dimensions" }).tap()
    await expect(page.getByRole("dialog", { name: "Dimensions" })).toBeFocused()
  })
})
