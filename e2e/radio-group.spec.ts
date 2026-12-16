import { expect, test, type Page } from "@playwright/test"
import { css, open, resolveColor, section } from "./helpers"

// Radio Group in a real browser, what jsdom cannot do or measure: the circle and its
// hit area, spacing, the fills at rest, under the pointer and pressed in both themes,
// focus, invalid, disabled, read-only, forced colors, RTL and 320px. The playground's
// "Radio Group" section (the docs examples) and the kitchen sink are the fixtures. The
// rest of its list is in tests/radio-group.test.tsx.

const sink = "/fixtures/radio-group/kitchen-sink"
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

test.describe("Radio Group", () => {
  test("is a 16px circle with a 24px hit area, on the label's first line", async ({ page }) => {
    await open(page)
    const s = section(page, "Radio Group")
    const radio = s.getByRole("radio", { name: "Hobby" })
    const b = (await radio.boundingBox())!
    expect([b.width, b.height]).toEqual([16, 16])
    expect(await css(radio, "width", "::after")).toBe("24px")
    const label = s.getByText("Hobby", { exact: true }).locator("xpath=ancestor-or-self::label")
    expect(b.y - (await label.boundingBox())!.y).toBe(2)
    // The description lines up with the label's text, not the circle.
    const description = s.getByText("Free for personal projects", { exact: false })
    expect((await description.boundingBox())!.x - b.x).toBeCloseTo(0, 0)
    expect(await css(description, "padding-inline-start")).toBe("24px")
  })

  test("items are 12 apart, 16 with descriptions, a row 24 apart under its legend", async ({ page }) => {
    await open(page)
    const s = section(page, "Radio Group")
    const top = async (name: string) => (await s.getByRole("radio", { name }).boundingBox())!
    expect((await top("Express")).y - (await top("Standard")).y).toBe(32) // 20 line + 12
    const compact = await top("Compact")
    const comfortable = await top("Comfortable")
    expect(comfortable.y).toBe(compact.y)
    const compactLabel = (await s.getByText("Compact", { exact: true }).locator("xpath=ancestor-or-self::label").boundingBox())!
    expect(Math.round(comfortable.x - (compactLabel.x + compactLabel.width))).toBe(24)
    const legend = (await s.getByText("Density", { exact: true }).boundingBox())!
    expect(compact.y).toBeGreaterThan(legend.y + legend.height)
    const group = s.getByRole("radiogroup", { name: "Plan" })
    expect(await css(group, "row-gap")).toBe("16px")
  })

  test("off is the soft surface, on is primary with a 6px dot", async ({ page }) => {
    await open(page)
    const s = section(page, "Radio Group")
    const off = s.getByRole("radio", { name: "Express" })
    const on = s.getByRole("radio", { name: "Standard" })
    expect(await css(off, "background-color")).toBe(await resolveColor(page, "var(--soft)"))
    expect(await css(on, "background-color")).toBe(await resolveColor(page, "var(--primary)"))
    expect(await css(on, "border-top-left-radius")).not.toBe("0px")
    const dot = on.locator("[data-slot=radio-group-indicator]")
    expect((await dot.boundingBox())!.width).toBe(6)
    expect(await css(dot, "background-color")).toBe(await resolveColor(page, "var(--primary-foreground)"))
    await expect(off.locator("[data-slot=radio-group-indicator]")).toHaveCount(0)
  })

  test("hover on the label darkens the ring, or the fill when chosen", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on touch")
    await open(page)
    const s = section(page, "Radio Group")
    const off = s.getByRole("radio", { name: "Express" })
    const rest = await css(off, "box-shadow")
    await s.getByText("Express", { exact: true }).hover()
    await expect.poll(() => css(off, "box-shadow")).not.toBe(rest)
    await s.getByText("Standard", { exact: true }).hover()
    expect(await css(s.getByRole("radio", { name: "Standard" }), "background-color")).toBe(await resolveColor(page, "var(--primary-hover)"))
  })

  test("clicking a label picks it", async ({ page }) => {
    await open(page)
    const s = section(page, "Radio Group")
    const express = s.getByRole("radio", { name: "Express" })
    await expect(async () => {
      await s.getByText("Express", { exact: true }).click()
      await expect(express).toHaveAttribute("aria-checked", "true", { timeout: 500 })
    }).toPass()
    await expect(s.getByRole("radio", { name: "Standard" })).toHaveAttribute("aria-checked", "false")
  })

  test("focus shows Button's outline at once, round", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    await open(page)
    const s = section(page, "Radio Group")
    const radio = s.getByRole("radio", { name: "Standard" })
    await expect(async () => {
      await radio.focus()
      await page.keyboard.press("ArrowDown")
      await expect(s.getByRole("radio", { name: "Express" })).toBeFocused({ timeout: 500 })
    }).toPass()
    const express = s.getByRole("radio", { name: "Express" })
    await expect(express).toHaveAttribute("aria-checked", "true")
    expect(await css(express, "outline-style")).toBe("solid")
    expect(await css(express, "outline-width")).toBe("2px")
    expect(await css(express, "outline-offset")).toBe("2px")
  })

  test("invalid rings every radio in destructive", async ({ page }) => {
    await open(page)
    const s = section(page, "Radio Group")
    const red = await resolveColor(page, "var(--destructive)")
    for (const name of ["Email", "Phone"]) expect(await css(s.getByRole("radio", { name }), "box-shadow")).toContain(red)
    await expect(s.getByText("Choose how we should reach you.")).toBeVisible()
  })

  test("disabled fades the label once, is reached by arrows and shows why", async ({ page, isMobile }) => {
    await open(page)
    const s = section(page, "Radio Group")
    const asia = s.getByRole("radio", { name: "Asia (Tokyo)" })
    const label = s.getByText("Asia (Tokyo)", { exact: true }).locator("xpath=ancestor-or-self::label")
    expect(await css(label, "opacity")).toBe("0.6")
    expect(await css(asia, "opacity")).toBe("1")
    expect(await css(asia, "cursor")).toBe("not-allowed")
    await s.getByText("Asia (Tokyo)", { exact: true }).click({ force: true })
    await expect(asia).toHaveAttribute("aria-checked", "false")
    test.skip(isMobile, "keyboard and tooltips")
    const us = s.getByRole("radio", { name: "United States (Virginia)" })
    await expect(async () => {
      await s.getByRole("radio", { name: "Europe (Frankfurt)" }).focus()
      await page.keyboard.press("ArrowDown")
      await expect(us).toBeFocused({ timeout: 500 })
    }).toPass()
    await page.keyboard.press("ArrowDown")
    await expect(asia).toBeFocused()
    await expect(asia).toHaveAttribute("aria-checked", "false")
    await expect(us).toHaveAttribute("aria-checked", "true")
    await expect(page.getByRole("tooltip", { name: "Opens in December" })).toBeVisible()
  })

  test("forced colors: an edge off, Highlight on", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await open(page)
    const s = section(page, "Radio Group")
    expect(await css(s.getByRole("radio", { name: "Express" }), "border-top-style")).toBe("solid")
    expect(await css(s.getByRole("radio", { name: "Standard" }), "background-color")).toBe(await resolveColor(page, "Highlight"))
  })

  test("in forced colors the chosen radio keeps Highlight under the pointer and pressed, on the circle and on its label", async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== "chromium" || isMobile, "forced colors emulation is Chromium only; a phone has no pointer")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const highlight = await resolveColor(page, "Highlight")
    const highlightText = await resolveColor(page, "HighlightText")
    const chosen = variant(page, "demo").getByRole("radio", { name: "Standard" })
    await chosen.hover()
    expect(await css(chosen, "background-color"), "on the circle").toBe(highlight)
    expect(await css(chosen, "color"), "on the circle").toBe(highlightText)
    await page.mouse.down()
    expect(await css(chosen, "background-color"), "pressed").toBe(highlight)
    await page.mouse.up()
    await variant(page, "demo").getByText("Standard", { exact: true }).hover()
    expect(await css(chosen, "background-color"), "on the label").toBe(highlight)
    const sibling = variant(page, "sibling labels").getByRole("radio", { name: "Light theme" })
    await variant(page, "sibling labels").getByText("Light theme").hover()
    expect(await css(sibling, "background-color"), "on a sibling label").toBe(highlight)
    const seat = variant(page, "disabled group").getByRole("radio", { name: "One" })
    await seat.hover()
    expect(await css(seat, "background-color"), "disabled").toBe(await resolveColor(page, "GrayText"))
  })

  for (const theme of ["light", "dark"] as const) {
    test(`the chosen radio takes --primary-hover under the pointer and --primary-active pressed, on the circle and on its label · ${theme}`, async ({ page, isMobile }) => {
      test.skip(isMobile, "no hover on touch")
      await openSink(page, theme)
      const chosen = variant(page, "demo").getByRole("radio", { name: "Standard" })
      await chosen.hover()
      expect(await css(chosen, "background-color")).toBe(await resolveFill(page, "var(--primary-hover)"))
      await page.mouse.down()
      expect(await css(chosen, "background-color")).toBe(await resolveFill(page, "var(--primary-active)"))
      await page.mouse.up()
      await page.mouse.move(0, 0)
      await variant(page, "demo").getByText("Standard", { exact: true }).hover()
      await page.mouse.down()
      expect(await css(chosen, "background-color"), "pressing the label").toBe(await resolveFill(page, "var(--primary-active)"))
      await page.mouse.up()
      const sibling = variant(page, "sibling labels").getByRole("radio", { name: "Light theme" })
      await variant(page, "sibling labels").getByText("Light theme").hover()
      expect(await css(sibling, "background-color")).toBe(await resolveFill(page, "var(--primary-hover)"))
      await page.mouse.down()
      expect(await css(sibling, "background-color"), "pressing a sibling label").toBe(await resolveFill(page, "var(--primary-active)"))
      await page.mouse.up()
    })
  }

  test("a click on the 24px hit area just outside the circle picks it", async ({ page }) => {
    await openSink(page)
    const red = variant(page, "none chosen").getByRole("radio", { name: "Red" })
    await red.scrollIntoViewIfNeeded()
    const b = (await red.boundingBox())!
    // Beside the circle, outside it and before the label's text starts.
    await page.mouse.click(b.x - 3, b.y + 8)
    await expect(red).toHaveAttribute("aria-checked", "true")
  })

  test("read-only keeps full strength, the default cursor and no hover, and never changes", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    await openSink(page)
    const group = variant(page, "read-only")
    const yearly = group.getByRole("radio", { name: "Yearly" })
    const monthly = group.getByRole("radio", { name: "Monthly" })
    expect(await css(yearly, "opacity")).toBe("1")
    expect(await css(monthly, "cursor")).toBe("default")
    await group.getByText("Monthly").click()
    await expect(monthly).toHaveAttribute("aria-checked", "false")
    test.skip(isMobile, "no hover on touch")
    const rest = await css(yearly, "background-color")
    await yearly.hover()
    expect(await css(yearly, "background-color")).toBe(rest)
  })

  test("Tab reaches a disabled group and its checked radio, and the arrows change nothing", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard")
    await openSink(page)
    const group = variant(page, "disabled group")
    await variant(page, "none chosen").getByRole("radio", { name: "Red" }).focus()
    await page.keyboard.press("Tab")
    const one = group.getByRole("radio", { name: "One" })
    await expect(one).toBeFocused()
    await page.keyboard.press("ArrowDown")
    await expect(one).toHaveAttribute("aria-checked", "true")
    await expect(group.getByRole("radio", { name: "Two" })).toHaveAttribute("aria-checked", "false")
    expect(await css(group.locator("label").first(), "opacity")).toBe("0.6")
  })

  test("in RTL a horizontal row runs from the right, and Left Arrow picks the next", async ({ page, isMobile }) => {
    await openSink(page)
    const rtl = variant(page, "rtl")
    const first = rtl.getByRole("radio", { name: "عادي" })
    const second = rtl.getByRole("radio", { name: "سريع" })
    expect((await first.boundingBox())!.x).toBeGreaterThan((await second.boundingBox())!.x)
    test.skip(isMobile, "keyboard")
    await first.focus()
    await page.keyboard.press("ArrowLeft")
    await expect(second).toBeFocused()
    await expect(second).toHaveAttribute("aria-checked", "true")
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
