import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Sheet in a real browser, what jsdom cannot do or measure: the edge it sits on, its
// size and corners, the fade and the last 40px, where a click lands, the scroll lock,
// focus as the browser moves it, the × on the title's line, pinned header and footer,
// RTL, forced colors and 320px. The rest of its list is in tests/sheet.test.tsx.

const box = async (locator: Locator) => (await locator.boundingBox())!

async function openFixture(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto("/fixtures/sheet")
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

/** The sheet has stopped moving, so its box is final. */
async function settled(sheet: Locator) {
  await expect(sheet).toBeVisible()
  await expect(sheet).not.toHaveAttribute("data-starting-style", /.*/)
  await sheet.page().evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {}))))
}

async function openSheet(page: Page, trigger: string, title: string) {
  await page.getByRole("button", { name: trigger, exact: true }).click()
  const sheet = page.getByRole("dialog", { name: title })
  await settled(sheet)
  return sheet
}

const rename = (page: Page) => openSheet(page, "Rename", "Rename project")

const radii = (sheet: Locator) =>
  sheet.evaluate((el) => {
    const style = getComputedStyle(el)
    return [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius].join(" ")
  })

test.describe("Sheet", () => {
  test("keeps Tab and Shift+Tab inside the sheet as the browser moves focus, starting on the first control, the × last", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openFixture(page)
    const sheet = await rename(page)
    const stops = [
      sheet.getByRole("textbox", { name: "Name" }),
      sheet.getByRole("button", { name: "Save" }),
      sheet.getByRole("button", { name: "Cancel" }),
      sheet.getByRole("button", { name: "Close" }),
    ]
    await expect(stops[0]).toBeFocused()
    for (const stop of stops.slice(1)) {
      await page.keyboard.press("Tab")
      await expect(stop).toBeFocused()
    }
    await page.keyboard.press("Tab")
    await expect(stops[0]).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(stops[3]).toBeFocused()
  })

  test("stops a click from reaching the page behind: it lands on the backdrop and closes the sheet", async ({ page }) => {
    await openFixture(page)
    const target = await box(page.getByRole("button", { name: "Behind" }))
    await rename(page)
    await page.mouse.click(target.x + target.width / 2, target.y + target.height / 2)
    await expect(page.getByRole("dialog")).toBeHidden()
    await expect(page.getByLabel("Clicks behind")).toHaveText("0")
  })

  test("covers the page with Dialog's backdrop, darker in dark mode", async ({ page }) => {
    for (const [theme, alpha] of [
      ["light", 0.2],
      ["dark", 0.7],
    ] as const) {
      await openFixture(page, theme)
      await rename(page)
      const backdrop = page.locator("[data-slot=sheet-overlay]")
      await expect.poll(() => css(backdrop, "opacity")).toBe("1")
      const colour = (await css(backdrop, "background-color")).match(/[\d.]+/g)!.map(Number)
      expect(colour.slice(0, 3), theme).toEqual([0, 0, 0])
      expect(colour[3], theme).toBeCloseTo(alpha, 2)
      const size = page.viewportSize()!
      const area = await box(backdrop)
      expect(area.width).toBe(size.width)
      expect(area.height).toBe(size.height)
    }
  })

  test("never scrolls the page behind while it is open", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no wheel")
    await openFixture(page)
    await rename(page)
    await page.mouse.move(200, 100)
    await page.mouse.wheel(0, 400)
    await page.waitForTimeout(200)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  test("sits on the right by default: as tall as the screen, 384 wide from sm, three quarters of a phone", async ({ page }) => {
    for (const [width, expected] of [
      [1280, 384],
      [400, 300],
      [320, 240],
    ]) {
      await page.setViewportSize({ width, height: 720 })
      await openFixture(page)
      const sheet = await rename(page)
      const area = await box(sheet)
      expect(Math.round(area.width), `at ${width}`).toBe(expected)
      expect(Math.round(area.x + area.width), `at ${width}`).toBe(width)
      expect(area.y).toBe(0)
      expect(Math.round(area.height)).toBe(720)
      expect(await radii(sheet)).toBe("16px 0px 0px 16px")
    }
  })

  test("wears Dialog's surface: the popover fill, a hairline and the dialog shadow", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openFixture(page, theme)
      const sheet = await rename(page)
      expect(await css(sheet, "background-color")).toBe(await resolveColor(page, "var(--popover)"))
      expect(await css(sheet, "box-shadow")).toMatch(/0px 0px 0px 1px/)
    }
  })

  test("sits on the edge it is told to, the two corners away from that edge rounded 16; top and bottom as tall as the content", async ({ page }) => {
    await openFixture(page)
    const size = page.viewportSize()!
    const sides = [
      ["Top", "0px 0px 16px 16px"],
      ["Right", "16px 0px 0px 16px"],
      ["Bottom", "16px 16px 0px 0px"],
      ["Left", "0px 16px 16px 0px"],
    ] as const
    for (const [side, corners] of sides) {
      const sheet = await openSheet(page, side, `${side} sheet`)
      const area = await box(sheet)
      expect(await radii(sheet), side).toBe(corners)
      if (side === "Top") expect(area.y, side).toBe(0)
      if (side === "Bottom") expect(Math.round(area.y + area.height), side).toBe(size.height)
      if (side === "Left") expect(area.x, side).toBe(0)
      if (side === "Right") expect(Math.round(area.x + area.width), side).toBe(size.width)
      if (side === "Top" || side === "Bottom") {
        expect(area.width, side).toBe(size.width)
        expect(area.height, side).toBeLessThan(size.height / 2)
        expect(await sheet.evaluate((el) => el.scrollHeight <= el.clientHeight), side).toBe(true)
      } else {
        expect(Math.round(area.height), side).toBe(size.height)
        // 384 from sm up, three quarters of a narrower screen.
        expect(Math.round(area.width), side).toBe(size.width >= 640 ? 384 : Math.round(size.width * 0.75))
      }
      await sheet.getByRole("button", { name: "Done" }).click()
      await expect(sheet).toBeHidden()
    }
  })

  test("never grows a bottom sheet past 96 short of the screen; the rest scrolls inside it", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 600 })
    await openFixture(page)
    const sheet = await openSheet(page, "Long", "Long sheet")
    const area = await box(sheet)
    expect(Math.round(area.y)).toBe(96)
    expect(Math.round(area.height)).toBe(600 - 96)
    expect(await sheet.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
    expect(await css(sheet, "overscroll-behavior-y")).toBe("contain")
  })

  test("fades in over 200ms and moves the last 40px from its edge; under reduced motion it only fades", async ({ page }) => {
    await openFixture(page)
    await page.getByRole("button", { name: "Rename", exact: true }).click()
    const sheet = page.getByRole("dialog", { name: "Rename project" })
    await expect(sheet).toBeVisible()
    expect(await css(sheet, "transition-duration")).toBe("0.2s")
    expect(await css(sheet, "transition-property")).toBe("opacity, translate")
    await settled(sheet)
    expect(await css(sheet, "opacity")).toBe("1")
    expect(await css(sheet, "translate")).toBe("none")
    // Closing, it heads 40px back toward the right edge as it fades.
    await page.keyboard.press("Escape")
    await expect(sheet).toHaveAttribute("data-ending-style", "")
    expect(await sheet.evaluate((el) => getComputedStyle(el).getPropertyValue("--tw-translate-x").trim())).toBe("calc(.25rem * 10)")
    await expect(sheet).toBeHidden()

    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.getByRole("button", { name: "Rename", exact: true }).click()
    await expect(sheet).toBeVisible()
    expect(await css(sheet, "transition-property")).toBe("opacity")
    await settled(sheet)
    const size = page.viewportSize()!
    const area = await box(sheet)
    expect(Math.round(area.x + area.width)).toBe(size.width)
  })

  test("puts the × 12 from the top and the end, 32 square, its glyph on the title's line; the header leaves it room", async ({ page }) => {
    await openFixture(page)
    const sheet = await rename(page)
    const area = await box(sheet)
    const close = await box(sheet.getByRole("button", { name: "Close" }))
    expect(close.width).toBe(32)
    expect(close.height).toBe(32)
    expect(Math.round(close.y - area.y)).toBe(12)
    expect(Math.round(area.x + area.width - (close.x + close.width))).toBe(12)
    const glyph = await box(sheet.getByRole("button", { name: "Close" }).locator("svg"))
    // A 32px button holds a 14px glyph, as every Button of that size.
    expect(glyph.width).toBe(14)
    const title = await box(sheet.getByRole("heading", { name: "Rename project" }))
    expect(Math.abs(glyph.y + glyph.height / 2 - (title.y + title.height / 2))).toBeLessThanOrEqual(1)
    expect(await css(sheet.locator("[data-slot=sheet-header]"), "padding-inline-end")).toBe("48px")
  })

  test("with no × the header keeps 16 at the end and the footer holds the ways out", async ({ page }) => {
    await openFixture(page)
    const sheet = await openSheet(page, "Review terms", "Terms of service")
    await expect(sheet.getByRole("button", { name: "Close" })).toHaveCount(0)
    expect(await css(sheet.locator("[data-slot=sheet-header]"), "padding-inline-end")).toBe("16px")
    await expect(sheet.getByRole("button", { name: "Accept" })).toBeVisible()
    await expect(sheet.getByRole("button", { name: "Decline" })).toBeVisible()
  })

  test("stacks the footer's actions full width at the bottom of a side sheet, the primary on top", async ({ page }) => {
    await openFixture(page)
    const sheet = await rename(page)
    const area = await box(sheet)
    const save = await box(sheet.getByRole("button", { name: "Save" }))
    const cancel = await box(sheet.getByRole("button", { name: "Cancel" }))
    expect(Math.round(save.width)).toBe(Math.round(area.width) - 32)
    expect(Math.round(cancel.width)).toBe(Math.round(save.width))
    expect(Math.round(cancel.y - (save.y + save.height))).toBe(8)
    expect(Math.round(area.y + area.height - (cancel.y + cancel.height))).toBe(16)
  })

  test("keeps a sticky header and footer in view while the rows between them scroll", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 500 })
    await openFixture(page)
    const sheet = await openSheet(page, "Activity", "Activity")
    expect(await sheet.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
    await sheet.evaluate((el) => el.scrollTo(0, 300))
    await expect.poll(() => sheet.evaluate((el) => el.scrollTop)).toBe(300)
    const area = await box(sheet)
    const header = await box(sheet.locator("[data-slot=sheet-header]"))
    const footer = await box(sheet.locator("[data-slot=sheet-footer]"))
    expect(Math.round(header.y)).toBe(Math.round(area.y))
    expect(Math.round(footer.y + footer.height)).toBe(Math.round(area.y + area.height))
    // They cover the rows that pass under them.
    const fill = await resolveColor(page, "var(--popover)")
    expect(await css(sheet.locator("[data-slot=sheet-header]"), "background-color")).toBe(fill)
    expect(await css(sheet.locator("[data-slot=sheet-footer]"), "background-color")).toBe(fill)
    // The × stays in its corner too, over the header, where a click reaches it.
    const close = await box(sheet.getByRole("button", { name: "Close" }))
    expect(Math.round(close.y - area.y)).toBe(12)
    expect(Math.round(area.x + area.width - (close.x + close.width))).toBe(12)
    await page.mouse.click(close.x + close.width / 2, close.y + close.height / 2)
    await expect(sheet).toBeHidden()
  })

  test("keeps the × where a click reaches it over a sticky header, before any scroll", { tag: "@enhancement" }, async ({ page }) => {
    await openFixture(page)
    const sheet = await openSheet(page, "Activity", "Activity")
    const close = await box(sheet.getByRole("button", { name: "Close" }))
    const hit = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x, y)?.closest("[data-slot=sheet-close-button]") !== null,
      [close.x + close.width / 2, close.y + close.height / 2],
    )
    expect(hit).toBe(true)
  })

  test("leaves the page usable when not modal: no backdrop, a click behind lands and the sheet stays", async ({ page }) => {
    await openFixture(page)
    const sheet = await openSheet(page, "Inspector", "Inspector")
    await expect(page.locator("[data-slot=sheet-overlay]")).toHaveCount(0)
    await page.getByRole("button", { name: "Behind" }).click()
    await expect(page.getByLabel("Clicks behind")).toHaveText("1")
    await expect(sheet).toBeVisible()
  })

  test("in RTL sits on the left when told to, its × at the top left and its text starting at the right", async ({ page }) => {
    await openFixture(page)
    const sheet = await openSheet(page, "تعديل الملف الشخصي", "تعديل الملف الشخصي")
    const area = await box(sheet)
    expect(area.x).toBe(0)
    expect(await radii(sheet)).toBe("0px 16px 16px 0px")
    expect(await css(sheet, "direction")).toBe("rtl")
    const close = await box(sheet.getByRole("button", { name: "إغلاق" }))
    expect(Math.round(close.x - area.x)).toBe(12)
    const title = await box(sheet.getByRole("heading", { name: "تعديل الملف الشخصي" }))
    expect(Math.round(title.x + title.width)).toBe(Math.round(area.x + area.width) - 16)
    expect(Math.round(title.x - area.x)).toBe(48)
  })

  test("draws its edge in CanvasText under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openFixture(page)
    const sheet = await rename(page)
    expect(await css(sheet, "border-top-width")).toBe("1px")
    expect(await css(sheet, "border-top-color")).toBe(await resolveColor(page, "CanvasText"))
  })

  test("shows the focus outline on the first control when opened from the keyboard", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openFixture(page)
    await page.getByRole("button", { name: "Rename", exact: true }).focus()
    await page.keyboard.press("Enter")
    const sheet = page.getByRole("dialog", { name: "Rename project" })
    await settled(sheet)
    const name = sheet.getByRole("textbox", { name: "Name" })
    await expect(name).toBeFocused()
    expect(await name.evaluate((el) => el.matches(":focus-visible"))).toBe(true)
    await page.keyboard.press("Tab")
    const save = sheet.getByRole("button", { name: "Save" })
    expect(await css(save, "outline-style")).toBe("solid")
    expect(await css(save, "outline-width")).toBe("2px")
  })

  test("at 320px nothing scrolls sideways, closed or with a sheet open on any edge", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openFixture(page)
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth)
    expect(await fits()).toBeLessThanOrEqual(320)
    for (const side of ["Top", "Right", "Bottom", "Left"]) {
      const sheet = await openSheet(page, side, `${side} sheet`)
      expect(await fits(), side).toBeLessThanOrEqual(320)
      const area = await box(sheet)
      expect(area.x, side).toBeGreaterThanOrEqual(0)
      expect(Math.round(area.x + area.width), side).toBeLessThanOrEqual(320)
      expect(await sheet.evaluate((el) => el.scrollWidth <= el.clientWidth), side).toBe(true)
      await sheet.getByRole("button", { name: "Done" }).click()
      await expect(sheet).toBeHidden()
    }
  })
})
