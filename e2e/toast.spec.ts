import { expect, test, type Locator, type Page } from "@playwright/test"
import { css } from "./helpers"

// Toast in a real browser, what jsdom cannot do or measure: its size and margins on a
// desktop and a phone, the stack collapsed and open, each position, RTL, a swipe and
// a text selection with a real mouse, a toast over a Dialog, the focus outline,
// forced colors and reduced motion. The rest of its list is in tests/toast.test.tsx.

const sink = "/fixtures/toast/kitchen-sink"
const box = async (locator: Locator) => (await locator.boundingBox())!
const variant = (page: Page, name: string) => page.locator(`[data-variant="${name}"]`)
const toasts = (page: Page) => page.locator("[data-slot=toast]")

async function openSink(page: Page) {
  await page.goto(sink)
  await page.locator("main").waitFor()
}

/** Waits until a toast has stopped moving (it slides in over 500ms). */
async function still(locator: Locator) {
  await expect(locator).toBeVisible()
  let last = ""
  await expect
    .poll(async () => {
      const b = JSON.stringify(await locator.boundingBox())
      const same = b === last
      last = b
      return same
    })
    .toBe(true)
  return box(locator)
}

test.describe("Toast", () => {
  test("sits 16 from the end and the bottom, 360 wide, rounded 12, padded 16 and 12 at the ×", async ({ page, isMobile }) => {
    test.skip(isMobile, "a desktop width")
    await openSink(page)
    await variant(page, "demo").getByRole("button", { name: "Add to calendar" }).click()
    const item = toasts(page).first()
    const b = await still(item)
    const view = page.viewportSize()!
    expect(b.width).toBe(360)
    expect(view.width - (b.x + b.width)).toBeCloseTo(16, 0)
    expect(view.height - (b.y + b.height)).toBeCloseTo(16, 0)
    expect(await css(item, "border-top-left-radius")).toBe("12px")
    const content = item.locator("[data-slot=toast-content]")
    expect(await css(content, "padding-inline-start")).toBe("16px")
    expect(await css(content, "padding-inline-end")).toBe("12px")
  })

  test("on a phone takes the full width less 16 at each side", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    await variant(page, "long").getByRole("button", { name: "Show a long toast" }).click()
    const b = await still(toasts(page).first())
    expect(b.x).toBeCloseTo(16, 0)
    expect(b.width).toBeCloseTo(288, 0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  })

  test("stacks: each older toast peeks 12 above and is 10% smaller; under the pointer they spread 12 apart; past three the oldest hides", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on a phone")
    await openSink(page)
    await variant(page, "many").getByRole("button", { name: "Upload four" }).click()
    const newest = page.getByRole("dialog", { name: "Upload 4 finished" })
    const second = page.getByRole("dialog", { name: "Upload 3 finished" })
    const n = await still(newest)
    const s = await still(second)
    expect(n.y - s.y).toBeCloseTo(12, 0)
    expect(s.width / n.width).toBeCloseTo(0.9, 2)
    await expect.poll(() => css(page.getByRole("dialog", { name: "Upload 1 finished", includeHidden: true }) as Locator, "opacity")).toBe("0")
    await newest.hover()
    await expect(newest).toHaveAttribute("data-expanded")
    const n2 = await still(newest)
    const s2 = await still(second)
    expect(n2.y - (s2.y + s2.height)).toBeCloseTo(12, 0)
    expect(s2.width).toBe(n2.width)
  })

  test("sits at the top centre and at the bottom start where position says", async ({ page, isMobile }) => {
    test.skip(isMobile, "a desktop width")
    await openSink(page)
    const view = page.viewportSize()!
    await variant(page, "position").getByRole("button", { name: "Show at the top" }).click()
    const top = await still(page.getByRole("dialog", { name: "Saved to Favorites" }))
    expect(top.y).toBeCloseTo(16, 0)
    expect(top.x + top.width / 2).toBeCloseTo(view.width / 2, 0)
    await variant(page, "translated").getByRole("button", { name: "Show with own labels" }).click()
    const start = await still(page.getByRole("dialog", { name: "All set" }))
    expect(start.x).toBeCloseTo(16, 0)
    expect(view.height - (start.y + start.height)).toBeCloseTo(16, 0)
    await expect(page.getByRole("region", { name: "Alerts" })).toBeAttached()
  })

  test("in a right-to-left page sits at the bottom left", async ({ page, isMobile }) => {
    test.skip(isMobile, "a desktop width")
    await openSink(page)
    await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"))
    await variant(page, "demo").getByRole("button", { name: "Add to calendar" }).click()
    const b = await still(toasts(page).first())
    expect(b.x).toBeCloseTo(16, 0)
  })

  test("a mouse dragging from the padding swipes it away toward the end; dragging across the title selects the words instead", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "a mouse")
    await openSink(page)
    await variant(page, "stay").getByRole("button", { name: "Show update notice" }).click()
    const item = page.getByRole("dialog", { name: "New version available" })
    const b = await still(item)
    const title = await box(item.locator("[data-slot=toast-title]"))
    await page.mouse.move(title.x + 2, title.y + title.height / 2)
    await page.mouse.down()
    await page.mouse.move(title.x + title.width - 2, title.y + title.height / 2, { steps: 10 })
    await page.mouse.up()
    expect(await page.evaluate(() => window.getSelection()?.toString())).toContain("New version")
    expect((await box(item)).x).toBeCloseTo(b.x, 0)
    // From the padding at the start, 120 toward the end.
    await page.mouse.move(b.x + 6, b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(b.x + 130, b.y + b.height / 2, { steps: 12 })
    await page.mouse.up()
    await expect(item).toHaveCount(0)
  })

  test("over an open Dialog its × closes it and leaves the dialog open", async ({ page }) => {
    await openSink(page)
    await variant(page, "over a dialog").getByRole("button", { name: "Open a dialog" }).click()
    const dialog = page.getByRole("dialog", { name: "Share" })
    await dialog.getByRole("button", { name: "Copy link" }).click()
    const item = page.getByRole("dialog", { name: "Link copied" })
    await still(item)
    await item.hover()
    await item.locator("[data-slot=toast-close]").click()
    await expect(item).toHaveCount(0)
    await expect(dialog).toBeVisible()
  })

  test("F6 then Tab puts the focus outline on the newest toast: 2px solid, 2 away", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openSink(page)
    const button = variant(page, "demo").getByRole("button", { name: "Add to calendar" })
    await button.click()
    const item = page.getByRole("dialog", { name: "Event created" })
    await still(item)
    await page.keyboard.press("F6")
    await page.keyboard.press("Tab")
    await expect(item).toBeFocused()
    expect(await css(item, "outline-style")).toBe("solid")
    expect(await css(item, "outline-width")).toBe("2px")
    expect(await css(item, "outline-offset")).toBe("2px")
    await page.keyboard.press("Escape")
    await expect(item).toHaveCount(0)
    await expect(button).toBeFocused()
  })

  test("in forced colors the toast has a CanvasText edge", async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium" || isMobile, "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    await variant(page, "demo").getByRole("button", { name: "Add to calendar" }).click()
    const item = toasts(page).first()
    await still(item)
    expect(await css(item, "border-top-style")).toBe("solid")
    expect(await css(item, "border-top-width")).toBe("1px")
  })

  test("with reduced motion only the opacity animates", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await openSink(page)
    await variant(page, "demo").getByRole("button", { name: "Add to calendar" }).click()
    const item = toasts(page).first()
    await expect(item).toBeVisible()
    expect(await css(item, "transition-property")).toBe("opacity")
  })
})
