import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Navigation Menu in a real browser, what jsdom cannot do or measure: sizes and the
// gaps of the row, where the panel opens (below, beside, above, in RTL, a second
// level), the pointer crossing the gap, the focus outline, Tab as the browser moves
// it, the fill under the pointer in both themes, forced colors, reduced motion and
// 320px. The rest of its list is in tests/navigation-menu.test.tsx.

const sink = "/fixtures/navigation-menu/kitchen-sink"
const box = async (locator: Locator) => (await locator.boundingBox())!
const variant = (page: Page, name: string) => page.locator(`[data-variant="${name}"]`)
const popup = (page: Page) => page.locator("[data-slot=navigation-menu-popup]")

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

/** Waits for the panel's 150ms fade and scale and its 350ms move to finish. */
async function settled(page: Page, panel = popup(page).first()) {
  await expect(panel).toBeVisible()
  await expect.poll(() => css(panel, "opacity")).toBe("1")
  await expect.poll(() => css(panel, "scale")).toMatch(/^(none|1)$/)
  let last = ""
  await expect
    .poll(async () => {
      const b = JSON.stringify(await box(panel))
      const same = b === last
      last = b
      return same
    })
    .toBe(true)
}

test.describe("Navigation Menu", () => {
  test("opens and closes a panel with Enter and Space, focus staying on the trigger", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openSink(page)
    const trigger = variant(page, "demo").getByRole("button", { name: "Product" })
    for (const key of ["Enter", "Space"]) {
      await trigger.focus()
      await page.keyboard.press(key)
      await expect(trigger, key).toHaveAttribute("aria-expanded", "true")
      await expect(page.getByRole("navigation", { name: "Product" }), key).toBeVisible()
      await page.keyboard.press(key)
      await expect(trigger, key).toHaveAttribute("aria-expanded", "false")
      await expect(popup(page), key).toHaveCount(0)
      await expect(trigger, key).toBeFocused()
    }
  })

  test("the row: items 36 high and 8 apart, the trigger padded 16 and 12 at the chevron, the panel 6 below from its start, rounded 8, links rounded 4", async ({ page, isMobile }) => {
    test.skip(isMobile, "the desktop row")
    await openSink(page)
    const demo = variant(page, "demo")
    const trigger = demo.getByRole("button", { name: "Product" })
    const next = demo.getByRole("button", { name: "Solutions" })
    const t = await box(trigger)
    expect(t.height).toBe(36)
    expect((await box(next)).x - (t.x + t.width)).toBeCloseTo(8, 0)
    expect(await css(trigger, "padding-inline-start")).toBe("16px")
    expect(await css(trigger, "padding-inline-end")).toBe("12px")
    expect(await css(trigger, "border-top-left-radius")).toBe("8px")
    expect((await box(trigger.locator("svg"))).width).toBe(16)
    await trigger.click()
    await settled(page)
    const p = await box(popup(page))
    expect(p.y - (t.y + t.height)).toBeCloseTo(6, 0)
    expect(p.x).toBeCloseTo(t.x, 0)
    expect(await css(popup(page), "border-top-left-radius")).toBe("8px")
    const link = popup(page).getByRole("link").first()
    expect(await css(link, "border-top-left-radius")).toBe("4px")
    expect(await css(link, "padding-top")).toBe("8px")
    // The chevron turns up while its panel is open.
    expect(await css(trigger.locator("svg"), "rotate")).toBe("180deg")
  })

  test("takes Button's heights at each size: 28, 32, 36, 40", async ({ page }) => {
    await openSink(page)
    const heights: number[] = []
    for (const size of ["xs", "sm", "default", "lg"]) {
      heights.push((await box(page.getByRole("navigation", { name: `Size ${size}` }).getByRole("button", { name: "Product" }))).height)
    }
    expect(heights).toEqual([28, 32, 36, 40])
  })

  test("keeps the panel open while the pointer crosses the gap into it, 6 below and 16 above", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on a phone")
    await openSink(page)
    for (const [name, label, sign] of [["demo", "Product", 1], ["above, far", "Legal", -1]] as const) {
      const trigger = variant(page, name).getByRole("button", { name: label })
      await trigger.scrollIntoViewIfNeeded()
      await trigger.hover()
      await settled(page)
      const t = await box(trigger)
      const p = await box(popup(page))
      // Down (or up) from the trigger's middle, a pixel at a time across the gap.
      const x = t.x + 20
      const from = sign > 0 ? t.y + t.height - 2 : t.y + 2
      const to = sign > 0 ? p.y + 10 : p.y + p.height - 10
      await page.mouse.move(x, from)
      await page.mouse.move(x, to, { steps: Math.abs(to - from) })
      await page.waitForTimeout(400)
      await expect(trigger, name).toHaveAttribute("aria-expanded", "true")
      await page.mouse.move(t.x + t.width + 400, from + sign * -200)
      await expect(trigger, name).toHaveAttribute("aria-expanded", "false")
    }
  })

  test("shows the focus outline at once: 2px solid, 2 away on an item, 0 on a link in the panel", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openSink(page)
    const trigger = variant(page, "demo").getByRole("button", { name: "Product" })
    // A click shows no outline; the keyboard does.
    await trigger.click()
    expect(await css(trigger, "outline-style")).toBe("none")
    await page.keyboard.press("Escape")
    await variant(page, "demo").getByRole("button", { name: "Solutions" }).focus()
    await page.keyboard.press("Shift+Tab")
    await expect(trigger).toBeFocused()
    await page.keyboard.press("Enter")
    expect(await css(trigger, "outline-style")).toBe("solid")
    expect(await css(trigger, "outline-width")).toBe("2px")
    expect(await css(trigger, "outline-offset")).toBe("2px")
    await page.keyboard.press("Tab")
    const link = page.getByRole("navigation", { name: "Product" }).getByRole("link").first()
    await expect(link).toBeFocused()
    expect(await css(link, "outline-style")).toBe("solid")
    expect(await css(link, "outline-offset")).toBe("0px")
  })

  test("Tab goes from the trigger into its panel and on along the row; the panel closes once focus leaves the menu", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openSink(page)
    const demo = variant(page, "demo")
    const trigger = demo.getByRole("button", { name: "Product" })
    await trigger.focus()
    await page.keyboard.press("Enter")
    const panel = page.getByRole("navigation", { name: "Product" })
    for (const name of ["Analytics", "Automations", "Integrations", "Security"]) {
      await page.keyboard.press("Tab")
      await expect(panel.getByRole("link", { name: new RegExp(`^${name}`) })).toBeFocused()
    }
    await page.keyboard.press("Tab")
    await expect(demo.getByRole("button", { name: "Solutions" })).toBeFocused()
    // As the W3C's disclosure navigation example: open while focus stays in the menu.
    await expect(trigger).toHaveAttribute("aria-expanded", "true")
    await page.keyboard.press("Tab")
    await page.keyboard.press("Tab")
    await expect(demo.getByRole("link", { name: "Docs" })).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(trigger).toHaveAttribute("aria-expanded", "false")
    await expect(popup(page)).toHaveCount(0)
  })

  test("keeps the panel named by its trigger while it fades out", async ({ page, isMobile }) => {
    test.skip(isMobile, "the desktop row")
    await openSink(page)
    await variant(page, "demo").getByRole("button", { name: "Product" }).click()
    await settled(page)
    // Sampled in the page on every frame from Escape until the panel is gone.
    const names = await page.evaluate(
      () =>
        new Promise<string[]>((resolve) => {
          const seen: string[] = []
          // Escape on the trigger, which keeps focus after the click.
          document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))
          const tick = () => {
            const panel = document.querySelector("[data-slot=navigation-menu-popup]")
            if (!panel) return resolve(seen)
            const id = panel.getAttribute("aria-labelledby")
            seen.push((id && document.getElementById(id)?.textContent) || "(no name)")
            requestAnimationFrame(tick)
          }
          tick()
        }),
    )
    expect(names.length).toBeGreaterThan(1)
    expect([...new Set(names)]).toEqual(["Product"])
  })

  test("in RTL the panel lines up with the trigger's right edge and reads right to left", async ({ page, isMobile }) => {
    test.skip(isMobile, "the desktop row")
    await openSink(page)
    const trigger = variant(page, "rtl").getByRole("button", { name: "المنتج" })
    await trigger.click()
    await settled(page)
    const t = await box(trigger)
    const p = await box(popup(page))
    expect(p.x + p.width).toBeCloseTo(t.x + t.width, 0)
    expect(await css(popup(page), "direction")).toBe("rtl")
  })

  test("vertical: the panel opens beside the item, its first link level with it; at 320px it goes under the item, full width", async ({ page }) => {
    await openSink(page)
    const trigger = variant(page, "vertical").getByRole("button", { name: "Projects" })
    await trigger.scrollIntoViewIfNeeded()
    await trigger.click()
    await settled(page)
    let t = await box(trigger)
    let p = await box(popup(page))
    if ((page.viewportSize()?.width ?? 0) >= 640) {
      expect(p.x).toBeGreaterThanOrEqual(t.x + t.width)
      expect((await box(popup(page).getByRole("link").first())).y).toBeCloseTo(t.y, 0)
    }
    await page.keyboard.press("Escape")
    await page.setViewportSize({ width: 320, height: 640 })
    await trigger.scrollIntoViewIfNeeded()
    await trigger.click()
    await settled(page)
    t = await box(trigger)
    p = await box(popup(page))
    expect(p.y).toBeGreaterThanOrEqual(t.y + t.height)
    expect(p.width).toBeGreaterThanOrEqual(190)
    expect(p.x + p.width).toBeLessThanOrEqual(320)
  })

  test("a second level opens beside its row, touching the parent panel, its first link level with the row", async ({ page, isMobile }) => {
    test.skip(isMobile, "the desktop row")
    await openSink(page)
    await variant(page, "nested").getByRole("button", { name: "Handbook" }).click()
    await settled(page)
    const parent = popup(page).first()
    const row = parent.getByRole("button", { name: "Styling" })
    await row.hover()
    await expect(popup(page)).toHaveCount(2)
    const child = popup(page).nth(1)
    await settled(page, child)
    const a = await box(parent)
    const b = await box(child)
    expect(b.x).toBeCloseTo(a.x + a.width, 0)
    expect((await box(child.getByRole("link").first())).y).toBeCloseTo((await box(row)).y, 0)
  })

  test("a link in the panel takes --accent under the pointer, and --muted on dark", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on a phone")
    for (const [theme, token] of [["light", "--accent"], ["dark", "--muted"]] as const) {
      await openSink(page, theme)
      const trigger = variant(page, "demo").getByRole("button", { name: "Product" })
      await trigger.click()
      await settled(page)
      const link = popup(page).getByRole("link").first()
      await link.hover()
      const want = await resolveColor(page, `var(${token})`)
      await expect.poll(() => css(link, "background-color"), theme).toBe(want)
    }
  })

  test("in forced colors the open trigger and the current page take Highlight, under the pointer too, and a disabled trigger GrayText at full strength", async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium" || isMobile, "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const demo = variant(page, "demo")
    const highlight = await resolveColor(page, "Highlight")
    const highlightText = await resolveColor(page, "HighlightText")
    const trigger = demo.getByRole("button", { name: "Product" })
    // The click leaves the pointer on the trigger: the hover fill must not win.
    await trigger.click()
    await expect.poll(() => css(trigger, "background-color")).toBe(highlight)
    expect(await css(trigger, "color")).toBe(highlightText)
    await page.keyboard.press("Escape")
    const current = variant(page, "vertical").getByRole("link", { name: "Overview" })
    await current.hover()
    expect(await css(current, "background-color")).toBe(highlight)
    expect(await css(current, "color")).toBe(highlightText)
    const disabled = variant(page, "disabled").getByRole("button", { name: "Reports" })
    expect(await css(disabled, "color")).toBe(await resolveColor(page, "GrayText"))
    expect(await css(disabled, "opacity")).toBe("1")
    await trigger.click()
    await settled(page)
    expect(await css(popup(page), "border-top-style")).toBe("solid")
  })

  test("with reduced motion the panel opens and moves without transitions", async ({ page, isMobile }) => {
    test.skip(isMobile, "the desktop row")
    await page.emulateMedia({ reducedMotion: "reduce" })
    await openSink(page)
    await variant(page, "demo").getByRole("button", { name: "Product" }).click()
    await expect(popup(page)).toBeVisible()
    expect(await css(popup(page), "transition-property")).toBe("none")
    expect(await css(popup(page).locator(".."), "transition-property")).toBe("none")
    expect(await css(popup(page).locator("[data-slot=navigation-menu-content]"), "transition-property")).toBe("none")
  })

  test("at 320px nothing scrolls sideways, closed or with the demo's panel open, and the text is 16px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    const width = () => page.evaluate(() => document.documentElement.scrollWidth)
    expect(await width()).toBe(320)
    const trigger = variant(page, "demo").getByRole("button", { name: "Product" })
    await trigger.click()
    await settled(page)
    expect(await width()).toBe(320)
    const p = await box(popup(page))
    expect(p.x).toBeGreaterThanOrEqual(8)
    expect(p.x + p.width).toBeLessThanOrEqual(312)
    expect(await css(popup(page).getByRole("link").first(), "font-size")).toBe("16px")
  })

  test("on a phone the menu button opens the links in a dialog, and a link closes it", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 })
    await openSink(page)
    const phone = variant(page, "phone")
    await expect(phone.getByRole("navigation", { name: "Site" })).toBeHidden()
    await phone.getByRole("button", { name: "Open menu" }).click()
    const dialog = page.getByRole("dialog", { name: "Menu" })
    await expect(dialog).toBeVisible()
    await dialog.getByRole("link", { name: "Pricing" }).click()
    await expect(dialog).toBeHidden()
  })
})
