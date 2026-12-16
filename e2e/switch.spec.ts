import { expect, test, type Page } from "@playwright/test"
import { css, open, resolveColor, section } from "./helpers"

// Switch in a real browser, what jsdom cannot do or measure: the track, thumb and hit
// area, where it sits on the label, the fills at rest, under the pointer and pressed in
// both themes, focus, invalid, disabled, read-only, forced colors, RTL and 320px. The
// playground's "Switch" section (the docs examples) and the kitchen sink are the
// fixtures. The rest of its list is in tests/switch.test.tsx.

const sink = "/fixtures/switch/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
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

test.describe("Switch", () => {
  test("is 40×20 with a flush 24×20 pill off, 22×18 on, and a 24px hit area; sm is 32×16", async ({ page }) => {
    await open(page)
    const s = section(page, "Switch")
    const on = s.getByRole("switch", { name: "Email notifications" })
    const b = (await on.boundingBox())!
    expect([b.width, b.height]).toEqual([40, 20])
    expect(await css(on, "height", "::after")).toBe("24px")
    // On, the thumb shrinks to 22×18 at the end, 1px from the track's edge.
    const t = (await on.locator("[data-slot=switch-thumb]").boundingBox())!
    expect([Math.round(t.width), Math.round(t.height)]).toEqual([22, 18])
    expect(Math.round(t.x + t.width)).toBe(b.x + b.width - 1)
    // Off, it is 24 wide, flush with the start.
    const off = s.getByRole("switch", { name: "Focus mode" })
    const ob = (await off.boundingBox())!
    const ot = (await off.locator("[data-slot=switch-thumb]").boundingBox())!
    expect([ot.x, ot.width, ot.height]).toEqual([ob.x, 24, 20])
    const sm = s.getByRole("switch", { name: "Bluetooth" })
    const sb = (await sm.boundingBox())!
    expect([sb.width, sb.height]).toEqual([32, 16])
    expect(await css(sm, "height", "::after")).toBe("24px")
    // sm sits on the label's 20px first line: 2px down.
    const label = s.getByText("Bluetooth", { exact: true }).locator("xpath=ancestor-or-self::label")
    expect(sb.y - (await label.boundingBox())!.y).toBe(2)
  })

  test("the description lines up with the label's text", async ({ page }) => {
    await open(page)
    const s = section(page, "Switch")
    const description = s.getByText("Mutes every notification", { exact: false })
    expect(await css(description, "padding-inline-start")).toBe("48px")
  })

  test("off is the gray track with the soft thumb, on is primary", async ({ page }) => {
    await open(page)
    const s = section(page, "Switch")
    const off = s.getByRole("switch", { name: "Focus mode" })
    const on = s.getByRole("switch", { name: "Email notifications" })
    expect(await css(off, "background-color")).toBe(await resolveColor(page, "var(--switch-track)"))
    expect(await css(off.locator("[data-slot=switch-thumb]"), "background-color")).toBe(await resolveColor(page, "var(--switch-thumb)"))
    expect(await css(on, "background-color")).toBe(await resolveColor(page, "var(--primary)"))
  })

  test("hover on the label darkens the track a step, off and on", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on touch")
    await open(page)
    const s = section(page, "Switch")
    const off = s.getByRole("switch", { name: "Focus mode" })
    await s.getByText("Focus mode", { exact: true }).hover()
    await expect.poll(() => css(off, "background-color")).toBe(await resolveColor(page, "var(--switch-track-hover)"))
    const on = s.getByRole("switch", { name: "Email notifications" })
    await s.getByText("Email notifications", { exact: true }).hover()
    expect(await css(on, "background-color")).toBe(await resolveColor(page, "var(--switch-on-hover)"))
  })

  test("clicking the label toggles it and moves the thumb", async ({ page }) => {
    await open(page)
    const s = section(page, "Switch")
    const control = s.getByRole("switch", { name: "Focus mode" })
    await expect(async () => {
      await s.getByText("Focus mode", { exact: true }).click()
      await expect(control).toHaveAttribute("aria-checked", "true", { timeout: 500 })
    }).toPass()
    const b = (await control.boundingBox())!
    const t = (await control.locator("[data-slot=switch-thumb]").boundingBox())!
    expect(t.x + t.width).toBe(b.x + b.width - 1)
  })

  test("a settings row puts the switch at the end and its label names it", async ({ page }) => {
    await open(page)
    const s = section(page, "Switch")
    const control = s.getByRole("switch", { name: "Marketing emails" })
    const row = control.locator("xpath=..")
    const r = (await row.boundingBox())!
    const b = (await control.boundingBox())!
    expect(Math.round(b.x + b.width)).toBe(Math.round(r.x + r.width))
    await s.getByText("Marketing emails", { exact: true }).click()
    await expect(control).toHaveAttribute("aria-checked", "true")
  })

  test("focus shows Button's outline at once", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    await open(page)
    const s = section(page, "Switch")
    const control = s.getByRole("switch", { name: "Email notifications" })
    await control.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(control).toBeFocused()
    expect(await css(control, "outline-style")).toBe("solid")
    expect(await css(control, "outline-width")).toBe("2px")
    expect(await css(control, "outline-offset")).toBe("2px")
  })

  test("invalid draws a destructive ring", async ({ page }) => {
    await open(page)
    const s = section(page, "Switch")
    const control = s.getByRole("switch", { name: "Automatic backups" })
    const red = await resolveColor(page, "var(--destructive)")
    expect(await css(control, "box-shadow")).toContain(red)
    expect(await css(control.locator("[data-slot=switch-thumb]"), "box-shadow")).toContain(red)
  })

  test("disabled fades the label once, stays focusable and shows why", async ({ page, isMobile }) => {
    await open(page)
    const s = section(page, "Switch")
    const control = s.getByRole("switch", { name: "Audit log" })
    const label = s.getByText("Audit log", { exact: true }).locator("xpath=ancestor-or-self::label")
    expect(await css(label, "opacity")).toBe("0.6")
    expect(await css(control, "opacity")).toBe("1")
    expect(await css(control, "cursor")).toBe("not-allowed")
    await s.getByText("Audit log", { exact: true }).click({ force: true })
    await expect(control).toHaveAttribute("aria-checked", "false")
    test.skip(isMobile, "tooltips open on hover and focus")
    await expect(async () => {
      await s.getByRole("switch", { name: "Automatic backups" }).focus()
      await page.keyboard.press("Tab")
      await expect(control).toBeFocused()
      await expect(page.getByRole("tooltip", { name: "Available on the Business plan" })).toBeVisible({ timeout: 500 })
    }).toPass()
  })

  test("right to left: the thumb moves to the start", async ({ page }) => {
    await open(page)
    const s = section(page, "Switch")
    const control = s.getByRole("switch", { name: "Email notifications" })
    await control.evaluate((element) => element.closest("label")!.setAttribute("dir", "rtl"))
    const b = (await control.boundingBox())!
    expect((await control.locator("[data-slot=switch-thumb]").boundingBox())!.x).toBe(b.x + 1)
  })

  test("forced colors: a CanvasText ring off, Highlight on", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await open(page)
    const s = section(page, "Switch")
    const off = s.getByRole("switch", { name: "Focus mode" })
    expect(await css(off, "box-shadow")).toContain(await resolveColor(page, "CanvasText"))
    expect(await css(off.locator("[data-slot=switch-thumb]"), "background-color")).toBe(await resolveColor(page, "CanvasText"))
    const on = s.getByRole("switch", { name: "Email notifications" })
    expect(await css(on, "background-color")).toBe(await resolveColor(page, "Highlight"))
  })

  test("in forced colors an on switch keeps Highlight under the pointer and pressed, on the track and on its label", async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium" || isMobile, "forced colors emulation is Chromium only; a phone has no pointer")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const highlight = await resolveColor(page, "Highlight")
    const on = variant(page, "demo").getByRole("switch", { name: "Email notifications" })
    await on.hover()
    expect(await css(on, "background-color"), "on the track").toBe(highlight)
    await page.mouse.down()
    expect(await css(on, "background-color"), "pressed").toBe(highlight)
    await page.mouse.up()
    await page.mouse.move(0, 0)
    // That press was a click; turn it on again with the label, which leaves the pointer on it.
    await variant(page, "demo").getByText("Email notifications", { exact: true }).click()
    await expect(on).toHaveAttribute("aria-checked", "true")
    expect(await css(on, "background-color"), "on the label").toBe(highlight)
    const small = variant(page, "invalid on, small disabled").getByRole("switch", { name: "Small and disabled" })
    await small.hover()
    expect(await css(small, "background-color"), "disabled").toBe(await resolveColor(page, "GrayText"))
  })

  for (const theme of ["light", "dark"] as const) {
    test(`the track darkens a step under the pointer and another pressed, off and on, on the switch and on its label · ${theme}`, async ({ page, isMobile }) => {
      test.skip(isMobile, "no hover on touch")
      await openSink(page, theme)
      const on = variant(page, "demo").getByRole("switch", { name: "Email notifications" })
      await on.hover()
      expect(await css(on, "background-color")).toBe(await resolveFill(page, "var(--switch-on-hover)"))
      await page.mouse.down()
      expect(await css(on, "background-color")).toBe(await resolveFill(page, "var(--switch-on-active)"))
      await page.mouse.up()
      // That press was a click: the switch is off now. Press it through its label's text.
      await page.mouse.move(0, 0)
      await variant(page, "demo").getByText("Email notifications", { exact: true }).hover()
      expect(await css(on, "background-color"), "off, the label under the pointer").toBe(await resolveFill(page, "var(--switch-track-hover)"))
      await page.mouse.down()
      expect(await css(on, "background-color"), "off, pressing the label").toBe(await resolveFill(page, "var(--switch-track-active)"))
      await page.mouse.up()
      await expect(on).toHaveAttribute("aria-checked", "true")
      await page.mouse.down()
      expect(await css(on, "background-color"), "on, pressing the label").toBe(await resolveFill(page, "var(--switch-on-active)"))
      await page.mouse.up()
      // A settings row's label is beside the switch (htmlFor).
      const marketing = variant(page, "settings").getByRole("switch", { name: "Marketing emails" })
      await variant(page, "settings").getByText("Marketing emails", { exact: true }).hover()
      expect(await css(marketing, "background-color")).toBe(await resolveFill(page, "var(--switch-track-hover)"))
      await page.mouse.down()
      expect(await css(marketing, "background-color"), "pressing a sibling label").toBe(await resolveFill(page, "var(--switch-track-active)"))
      await page.mouse.up()
    })
  }

  test("read-only keeps full strength, the default cursor and no hover, and never changes", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    await openSink(page)
    const control = variant(page, "read-only").getByRole("switch")
    expect(await css(control, "opacity")).toBe("1")
    expect(await css(control, "cursor")).toBe("default")
    await variant(page, "read-only").getByText("Two-factor authentication").click()
    await expect(control).toHaveAttribute("aria-checked", "true")
    test.skip(isMobile, "no hover on touch")
    const rest = await css(control, "background-color")
    await control.hover()
    expect(await css(control, "background-color")).toBe(rest)
  })

  test("an on switch that is invalid stays primary, and its focus outline is red", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    await openSink(page)
    const control = variant(page, "invalid on, small disabled").getByRole("switch", { name: "On but invalid" })
    expect(await css(control, "background-color")).toBe(await resolveFill(page, "var(--primary)"))
    await variant(page, "group").getByRole("switch", { name: "Push" }).focus()
    await page.keyboard.press("Tab")
    await expect(control).toBeFocused()
    expect(await css(control, "outline-color")).toBe(await resolveColor(page, "var(--destructive)"))
  })

  test("a click on the hit area just above the track toggles it", async ({ page }) => {
    await openSink(page)
    const control = variant(page, "group").getByRole("switch", { name: "Push" })
    await control.scrollIntoViewIfNeeded()
    const b = (await control.boundingBox())!
    await page.mouse.click(b.x + b.width / 2, b.y - 1)
    await expect(control).toHaveAttribute("aria-checked", "true")
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
