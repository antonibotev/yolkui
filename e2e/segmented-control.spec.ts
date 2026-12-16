import { expect, test, type Locator } from "@playwright/test"
import { css, open, resolveColor, section } from "./helpers"

// SegmentedControl: what only a real layout engine shows — the measured sliding
// surface, equal columns, the focus outline, the disabled item (focusable, with a tooltip), RTL, forced colors.

function control(page: Parameters<typeof section>[0], name: string) {
  return section(page, "Segmented Control").getByRole("radiogroup", { name, exact: true })
}

/** The sliding surface sits exactly on the checked item (1px for rounding). */
async function expectIndicatorOnChecked(group: Locator) {
  const indicator = group.locator("[data-slot=segmented-control-indicator]")
  await expect(indicator).toBeVisible()
  await expect
    .poll(async () => {
      const [i, c] = await Promise.all([indicator.boundingBox(), group.locator("[data-checked]").boundingBox()])
      return Math.max(Math.abs(i!.x - c!.x), Math.abs(i!.width - c!.width))
    })
    .toBeLessThanOrEqual(1)
}

for (const theme of ["light", "dark"] as const) {
  test.describe(`Segmented Control · ${theme}`, () => {
    test.beforeEach(async ({ page }) => open(page, theme))

    test("heights match Button at every size", async ({ page }) => {
      for (const [size, height] of [["xs", 28], ["sm", 32], ["default", 36], ["lg", 40]] as const) {
        const box = await control(page, `Range, ${size}`).boundingBox()
        expect(box!.height).toBe(height)
      }
    })

    test("the selection slides to the picked item", async ({ page }) => {
      const group = control(page, "Range, default")
      await expectIndicatorOnChecked(group)
      await group.getByRole("radio", { name: "Month" }).click()
      await expect(group.getByRole("radio", { name: "Month" })).toBeChecked()
      await expectIndicatorOnChecked(group)
    })

    test("the selection follows when an item is removed from a control with a width", async ({ page }) => {
      // w-full: removing an item moves the others but leaves the control's size alone.
      const group = control(page, "Billing period")
      await expectIndicatorOnChecked(group)
      await group.getByRole("radio", { name: "Monthly" }).evaluate((item) => item.remove())
      await expectIndicatorOnChecked(group)
    })

    test("clicking the selected item keeps it selected", async ({ page }) => {
      const day = control(page, "Range, default").getByRole("radio", { name: "Day" })
      await expect(day).toBeChecked()
      await day.click()
      await expect(day).toBeChecked()
    })

    test("every item is as wide as the widest, and a width is shared equally", async ({ page }) => {
      const group = control(page, "Billing period")
      const [box, ...items] = await Promise.all([
        group.boundingBox(),
        ...(await group.getByRole("radio").all()).map((r) => r.boundingBox()),
      ])
      const widths = items.map((b) => b!.width)
      expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1)
      expect(Math.abs(widths.reduce((a, b) => a + b, 0) - box!.width)).toBeLessThanOrEqual(1)
    })

    test("an icon-only item is square with a 16px icon", async ({ page }) => {
      const list = control(page, "View").getByRole("radio", { name: "List" })
      const box = await list.boundingBox()
      expect(Math.abs(box!.width - box!.height)).toBeLessThanOrEqual(0.5)
      const icon = await list.locator("svg").boundingBox()
      expect(icon!.width).toBe(16)
    })

    test("Tab shows a solid 2px outline in --ring, at once", async ({ page, isMobile }) => {
      test.skip(isMobile, "no Tab on a phone")
      const day = control(page, "Range, default").getByRole("radio", { name: "Day" })
      await day.focus()
      // focus() from script does not always match :focus-visible; a real Tab does.
      await page.keyboard.press("Shift+Tab")
      await page.keyboard.press("Tab")
      await expect(day).toBeFocused()
      const ring = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ring"))
      expect(await css(day, "outline-style")).toBe("solid")
      expect(await css(day, "outline-width")).toBe("2px")
      expect(await css(day, "outline-offset")).toBe("2px")
      expect(await css(day, "outline-color")).toBe(await resolveColor(page, ring.trim()))
      expect(await css(day, "transition-property")).not.toMatch(/outline|all/)
    })

    test("a disabled item fades, keeps pointer events, arrows land on it without selecting it", async ({ page, isMobile }) => {
      const group = control(page, "Delivery")
      const sameDay = group.getByRole("radio", { name: "Same day" })
      expect(await css(sameDay, "opacity")).toBe("0.6")
      expect(await css(sameDay, "cursor")).toBe("not-allowed")
      expect(await css(sameDay, "pointer-events")).not.toBe("none")
      await expect(sameDay).toHaveAttribute("aria-disabled", "true")
      // The reason is its tooltip, read as its description.
      await expect(sameDay).toHaveAccessibleDescription("Only for orders placed before 14:00")

      // A click never selects it.
      await sameDay.click({ force: true })
      await expect(sameDay).not.toBeChecked()

      if (isMobile) return // no arrow keys on a phone
      const standard = group.getByRole("radio", { name: "Standard" })
      const express = group.getByRole("radio", { name: "Express" })
      await standard.click()
      await page.keyboard.press("ArrowRight")
      await expect(express).toBeFocused()
      await expect(express).toBeChecked()
      // Onto the disabled item: focus, no selection, and its tooltip shows.
      await page.keyboard.press("ArrowRight")
      await expect(sameDay).toBeFocused()
      await expect(express).toBeChecked()
      await expect(page.getByRole("tooltip", { name: "Only for orders placed before 14:00" })).toBeVisible()
      await page.keyboard.press("Space")
      await expect(express).toBeChecked()
      // Off it, both ways: the next item is focused and selected (the list loops).
      await page.keyboard.press("ArrowRight")
      await expect(standard).toBeFocused()
      await expect(standard).toBeChecked()
      await page.keyboard.press("ArrowLeft")
      await expect(sameDay).toBeFocused()
      await page.keyboard.press("ArrowLeft")
      await expect(express).toBeFocused()
      await expect(express).toBeChecked()
    })
  })
}

test("right to left: items start at the right, arrows follow, the surface stays on the item", async ({ page, isMobile }) => {
  await open(page)
  const group = control(page, "النطاق")
  const [day, month] = await Promise.all([
    group.getByRole("radio", { name: "يوم" }).boundingBox(),
    group.getByRole("radio", { name: "شهر" }).boundingBox(),
  ])
  expect(day!.x).toBeGreaterThan(month!.x)
  await expectIndicatorOnChecked(group)

  if (isMobile) return // no arrow keys on a phone
  // The Arabic labels: day يوم, week أسبوع, month شهر.
  await group.getByRole("radio", { name: "أسبوع" }).focus()
  // Month is on the left in RTL, so ArrowLeft goes forward to it.
  await page.keyboard.press("ArrowLeft")
  await expect(group.getByRole("radio", { name: "شهر" })).toBeChecked()
  await expectIndicatorOnChecked(group)
})

test.describe("Segmented Control · forced colors", () => {
  test.use({ forcedColors: "active", colorScheme: "light" })
  test.skip(({ browserName }) => browserName !== "chromium", "forced-colors emulation is Chromium-only")

  test("the track keeps a border, the selection is Highlight, disabled turns GrayText", async ({ page }) => {
    await open(page)
    const group = control(page, "Delivery")
    expect(await css(group, "border-top-style")).toBe("solid")
    expect(await css(group, "border-top-color")).toBe(await resolveColor(page, "ButtonBorder"))
    const indicator = group.locator("[data-slot=segmented-control-indicator]")
    expect(await css(indicator, "background-color")).toBe(await resolveColor(page, "Highlight"))
    expect(await css(group.getByRole("radio", { name: "Standard" }), "color")).toBe(await resolveColor(page, "HighlightText"))
    const sameDay = group.getByRole("radio", { name: "Same day" })
    expect(await css(sameDay, "color")).toBe(await resolveColor(page, "GrayText"))
    expect(await css(sameDay, "opacity")).toBe("1")
  })
})

test.describe("Segmented Control · reduced motion", () => {
  test.use({ reducedMotion: "reduce" })

  test("the selection jumps instead of sliding", async ({ page }) => {
    await open(page)
    const group = control(page, "Range, default")
    const indicator = group.locator("[data-slot=segmented-control-indicator]")
    await expect(indicator).toBeVisible()
    expect(await css(indicator, "transition-property")).toBe("none")
    await group.getByRole("radio", { name: "Month" }).click()
    // No poll: with no transition the surface is on the item at once.
    const [i, c] = await Promise.all([indicator.boundingBox(), group.locator("[data-checked]").boundingBox()])
    expect(Math.abs(i!.x - c!.x)).toBeLessThanOrEqual(1)
  })
})

test.describe("Segmented Control · kitchen sink", () => {
  const sink = "/fixtures/segmented-control/kitchen-sink"
  const variant = (page: Parameters<typeof section>[0], name: string) => page.locator(`section[data-variant="${name}"]`)

  test("an item at rest is muted and comes to full strength under the pointer", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on touch")
    await page.goto(sink)
    const day = variant(page, "demo").getByRole("radio", { name: "Day" })
    const rest = await css(day, "color")
    await day.hover()
    await expect.poll(() => css(day, "color")).toBe(await resolveColor(page, "var(--secondary-foreground)"))
    expect(rest).not.toBe(await resolveColor(page, "var(--secondary-foreground)"))
  })

  test("a read-only control looks as at rest, keeps its value and points as usual", { tag: "@enhancement" }, async ({ page }) => {
    await page.goto(sink)
    const group = variant(page, "read only").getByRole("radiogroup")
    const solo = group.getByRole("radio", { name: "Solo" })
    expect(await css(solo, "opacity")).toBe("1")
    await solo.click()
    await expect(group.getByRole("radio", { name: "Team" })).toHaveAttribute("aria-checked", "true")
  })

  test("the controlled control reports each change", async ({ page }) => {
    await page.goto(sink)
    await variant(page, "controlled").getByRole("radio", { name: "Columns" }).click()
    await expect(page.getByTestId("controlled-value")).toHaveText("columns")
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(sink)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})

test.describe("Segmented Control · before scripts run", () => {
  test.use({ javaScriptEnabled: false })

  test("the server's HTML already shows the selection on the checked item", async ({ page }) => {
    await page.goto("/fixtures/segmented-control/kitchen-sink")
    const week = page.locator('section[data-variant="demo"] [data-slot=segmented-control-item][data-checked]')
    await expect(week).toHaveText("Week")
    const fill = await css(week, "background-color")
    expect(fill).not.toBe("rgba(0, 0, 0, 0)")
  })
})
