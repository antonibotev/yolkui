import { expect, test, type Page } from "@playwright/test"
import { css, open, resolveColor, section } from "./helpers"

// Checkbox in a real browser, what jsdom cannot do or measure: the box and its hit
// area, where it sits on the label, the fills at rest and under the pointer in both
// themes, focus, invalid, disabled, read-only, forced colors, RTL and 320px. The
// playground's "Checkbox" section (the docs examples) and the kitchen sink are the
// fixtures. The rest of its list is in tests/checkbox.test.tsx.

const sink = "/fixtures/checkbox/kitchen-sink"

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
const variant = (page: Page, name: string) => page.locator(`[data-variant="${name}"]`)

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Checkbox", () => {
  test("is a 16px box with a 24px hit area, on the label's first line", async ({ page }) => {
    await open(page)
    const s = section(page, "Checkbox")
    const box = s.getByRole("checkbox", { name: "Product updates" })
    const b = (await box.boundingBox())!
    expect([b.width, b.height]).toEqual([16, 16])
    expect(await css(box, "width", "::after")).toBe("24px")
    const label = s.getByText("Product updates", { exact: true }).locator("xpath=ancestor-or-self::label")
    const l = (await label.boundingBox())!
    expect(b.y - l.y).toBe(2)
    // The description lines up with the label's text, not the box.
    const description = s.getByText("A short email when something new ships", { exact: false })
    expect((await description.boundingBox())!.x - b.x).toBeCloseTo(0, 0)
    expect(await css(description, "padding-inline-start")).toBe("24px")
  })

  test("off is the soft surface, on is primary with a tick, mixed shows a dash", async ({ page }) => {
    await open(page)
    const s = section(page, "Checkbox")
    const off = s.getByRole("checkbox", { name: "Product updates" })
    const on = s.getByRole("checkbox", { name: "Remember this device" })
    const mixed = s.getByRole("checkbox", { name: "All activity" })
    expect(await css(off, "background-color")).toBe(await resolveColor(page, "var(--soft)"))
    expect(await css(on, "background-color")).toBe(await resolveColor(page, "var(--primary)"))
    expect(await css(mixed, "background-color")).toBe(await resolveColor(page, "var(--primary)"))
    await expect(on.locator("svg").first()).toBeVisible()
    await expect(on.locator("svg").last()).toBeHidden()
    await expect(mixed.locator("svg").first()).toBeHidden()
    await expect(mixed.locator("svg").last()).toBeVisible()
    expect((await mixed.locator("svg").last().boundingBox())!.width).toBe(12)
  })

  test("hover on the label darkens the ring, or the fill when checked", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on touch")
    await open(page)
    const s = section(page, "Checkbox")
    const off = s.getByRole("checkbox", { name: "Product updates" })
    const rest = await css(off, "box-shadow")
    await s.getByText("Product updates", { exact: true }).hover()
    await expect.poll(() => css(off, "box-shadow")).not.toBe(rest)
    const on = s.getByRole("checkbox", { name: "Remember this device" })
    await s.getByText("Remember this device", { exact: true }).hover()
    expect(await css(on, "background-color")).toBe(await resolveColor(page, "var(--primary-hover)"))
  })

  test("clicking the label toggles it", async ({ page }) => {
    await open(page)
    const s = section(page, "Checkbox")
    const box = s.getByRole("checkbox", { name: "Product updates" })
    await expect(async () => {
      await s.getByText("Product updates", { exact: true }).click()
      await expect(box).toHaveAttribute("aria-checked", "true", { timeout: 500 })
    }).toPass()
  })

  test("focus shows Button's outline at once", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    await open(page)
    const s = section(page, "Checkbox")
    const box = s.getByRole("checkbox", { name: "Remember this device" })
    await box.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(box).toBeFocused()
    expect(await css(box, "outline-style")).toBe("solid")
    expect(await css(box, "outline-width")).toBe("2px")
    expect(await css(box, "outline-offset")).toBe("2px")
  })

  test("invalid draws a destructive ring", async ({ page }) => {
    await open(page)
    const s = section(page, "Checkbox")
    const box = s.getByRole("checkbox", { name: "I agree to the terms" })
    const red = await resolveColor(page, "var(--destructive)")
    expect(await css(box, "box-shadow")).toContain(red)
  })

  test("disabled fades the label once, stays focusable and shows why", async ({ page, isMobile }) => {
    await open(page)
    const s = section(page, "Checkbox")
    const box = s.getByRole("checkbox", { name: "Require single sign-on" })
    const label = s.getByText("Require single sign-on", { exact: true }).locator("xpath=ancestor-or-self::label")
    expect(await css(label, "opacity")).toBe("0.6")
    expect(await css(box, "opacity")).toBe("1")
    expect(await css(box, "cursor")).toBe("not-allowed")
    await s.getByText("Require single sign-on", { exact: true }).click({ force: true })
    await expect(box).toHaveAttribute("aria-checked", "false")
    test.skip(isMobile, "tooltips open on hover and focus")
    // Tab onto it from the checkbox before, so focus is keyboard focus in every browser.
    await expect(async () => {
      await s.getByRole("checkbox", { name: "I agree to the terms" }).focus()
      await page.keyboard.press("Tab")
      await expect(box).toBeFocused()
      await expect(page.getByRole("tooltip", { name: "Available on the Business plan" })).toBeVisible({ timeout: 500 })
    }).toPass()
  })

  test("forced colors: an edge off, Highlight on", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await open(page)
    const s = section(page, "Checkbox")
    expect(await css(s.getByRole("checkbox", { name: "Product updates" }), "border-top-style")).toBe("solid")
    const on = s.getByRole("checkbox", { name: "Remember this device" })
    expect(await css(on, "background-color")).toBe(await resolveColor(page, "Highlight"))
  })

  test("in forced colors a checked or mixed box keeps Highlight under the pointer, on the box and on its label", async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium" || isMobile, "forced colors emulation is Chromium only; a phone has no pointer")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const highlight = await resolveColor(page, "Highlight")
    const highlightText = await resolveColor(page, "HighlightText")
    const on = variant(page, "demo").getByRole("checkbox", { name: "Remember this device" })
    const mixed = variant(page, "group").getByRole("checkbox", { name: "All activity" })
    for (const [box, label] of [
      [on, "Remember this device"],
      [mixed, "All activity"],
    ] as const) {
      await box.hover()
      expect(await css(box, "background-color"), `${label}, on the box`).toBe(highlight)
      expect(await css(box, "color"), `${label}, on the box`).toBe(highlightText)
      await page.getByText(label, { exact: true }).hover()
      expect(await css(box, "background-color"), `${label}, on the label`).toBe(highlight)
      await page.mouse.move(0, 0)
      await box.hover()
      await page.mouse.down()
      expect(await css(box, "background-color"), `${label}, pressed`).toBe(highlight)
      await page.mouse.up()
      await page.mouse.move(0, 0)
    }
    // A disabled checked box stays GrayText.
    const backups = variant(page, "disabled").getByRole("checkbox", { name: "Daily backups" })
    await backups.hover()
    expect(await css(backups, "background-color")).toBe(await resolveColor(page, "GrayText"))
    // A sibling label (htmlFor) lights it too.
    const sibling = variant(page, "sibling label").getByRole("checkbox", { name: "Accept the terms" })
    await variant(page, "sibling label").getByText("Accept the terms").hover()
    expect(await css(sibling, "background-color")).toBe(highlight)
  })

  test("a click on the 24px hit area just outside the box toggles it", async ({ page }) => {
    await openSink(page)
    const box = variant(page, "controlled").getByRole("checkbox")
    await box.scrollIntoViewIfNeeded()
    const b = (await box.boundingBox())!
    // The corner of the 24px area: outside the box and outside its label's row.
    await page.mouse.click(b.x - 3, b.y - 3)
    await expect(box).toHaveAttribute("aria-checked", "true")
  })

  test("changes at once: no transition on the box", async ({ page }) => {
    await openSink(page)
    const box = variant(page, "controlled").getByRole("checkbox")
    expect(await css(box, "transition-duration")).toBe("0s")
    await box.click()
    await page.mouse.move(0, 0)
    expect(await css(box, "background-color")).toBe(await resolveFill(page, "var(--primary)"))
  })

  for (const theme of ["light", "dark"] as const) {
    test(`under the pointer an off box darkens its ring, an on box takes --primary-hover, and a press --primary-active, on the box and on its label · ${theme}`, async ({ page, isMobile }) => {
      test.skip(isMobile, "no hover on touch")
      await openSink(page, theme)
      const off = variant(page, "demo").getByRole("checkbox", { name: "Product updates" })
      const rest = await css(off, "box-shadow")
      await off.hover()
      await expect.poll(() => css(off, "box-shadow")).not.toBe(rest)
      const on = variant(page, "demo").getByRole("checkbox", { name: "Remember this device" })
      await on.hover()
      expect(await css(on, "background-color")).toBe(await resolveFill(page, "var(--primary-hover)"))
      await page.mouse.down()
      expect(await css(on, "background-color")).toBe(await resolveFill(page, "var(--primary-active)"))
      await page.mouse.up()
      // That press was a click: check it again, then press its label's text, which
      // presses the box too.
      await on.click()
      await expect(on).toHaveAttribute("aria-checked", "true")
      await page.mouse.move(0, 0)
      const text = variant(page, "demo").getByText("Remember this device", { exact: true })
      await text.hover()
      await page.mouse.down()
      expect(await css(on, "background-color")).toBe(await resolveFill(page, "var(--primary-active)"))
      await page.mouse.up()
      // A sibling label (htmlFor), pressed.
      const sibling = variant(page, "sibling label").getByRole("checkbox", { name: "Accept the terms" })
      await variant(page, "sibling label").getByText("Accept the terms").hover()
      expect(await css(sibling, "background-color")).toBe(await resolveFill(page, "var(--primary-hover)"))
      await page.mouse.down()
      expect(await css(sibling, "background-color")).toBe(await resolveFill(page, "var(--primary-active)"))
      await page.mouse.up()
    })
  }

  test("read-only keeps full strength, the default cursor and no hover", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on touch")
    await openSink(page)
    const box = variant(page, "read-only").getByRole("checkbox", { name: "Keep an audit log" })
    const rest = await css(box, "background-color")
    expect(await css(box, "opacity")).toBe("1")
    expect(await css(box, "cursor")).toBe("default")
    expect(await css(variant(page, "read-only").locator("label"), "cursor")).toBe("default")
    await box.hover()
    expect(await css(box, "background-color")).toBe(rest)
    await variant(page, "read-only").getByText("Keep an audit log").click()
    await expect(box).toHaveAttribute("aria-checked", "true")
  })

  test("a checked invalid box stays primary, and its focus outline is red", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    await openSink(page)
    const box = variant(page, "mixed, invalid checked").getByRole("checkbox", { name: "Checked but invalid" })
    expect(await css(box, "background-color")).toBe(await resolveColor(page, "var(--primary)"))
    await variant(page, "mixed, invalid checked").getByRole("checkbox", { name: "Some rows selected" }).focus()
    await page.keyboard.press("Tab")
    await expect(box).toBeFocused()
    expect(await css(box, "outline-color")).toBe(await resolveColor(page, "var(--destructive)"))
  })

  test("Tab reaches every box of a disabled group, and Space changes none", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard")
    await openSink(page)
    const group = variant(page, "disabled group")
    const cheese = group.getByRole("checkbox", { name: "Cheese" })
    const olives = group.getByRole("checkbox", { name: "Olives" })
    await variant(page, "mixed, invalid checked").getByRole("checkbox", { name: "Checked but invalid" }).focus()
    await page.keyboard.press("Tab")
    await expect(cheese).toBeFocused()
    await page.keyboard.press("Space")
    await expect(cheese).toHaveAttribute("aria-checked", "true")
    await page.keyboard.press("Tab")
    await expect(olives).toBeFocused()
    await page.keyboard.press("Space")
    await expect(olives).toHaveAttribute("aria-checked", "false")
    expect(await css(group.locator("label").first(), "opacity")).toBe("0.6")
  })

  test("in RTL the box sits at the start, the right of its label", async ({ page }) => {
    await openSink(page)
    const rtl = variant(page, "rtl")
    const box = (await rtl.getByRole("checkbox").boundingBox())!
    const text = (await rtl.getByText("تذكر هذا الجهاز").boundingBox())!
    expect(box.x).toBeGreaterThan(text.x + text.width - 20)
    await rtl.getByText("تذكر هذا الجهاز").click()
    await expect(rtl.getByRole("checkbox")).toHaveAttribute("aria-checked", "true")
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
