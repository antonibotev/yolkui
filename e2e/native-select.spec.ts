import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Native Select in a real browser, what jsdom cannot do or measure: heights, the
// chevron, the surface under the pointer for each variant in both modes, focus,
// invalid, disabled, the placeholder's colour, a ButtonGroup's corners, 16px on
// phones, forced colors, RTL and 320px. The open list is the system's and is not
// measured. The rest of its list is in tests/native-select.test.tsx.

const sink = "/fixtures/native-select/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const surface = (select: Locator) => select.locator("..")
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openSink(page: Page, mode: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("mode", t), mode)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.mode === t, mode)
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

test.describe("Native Select", () => {
  test("its chevron sits as far from the end as from the top and bottom, at every size and in the pill", async ({ page }) => {
    await openSink(page)
    for (const field of await variant(page, "sizes").locator("[data-slot=native-select-wrapper]").all()) {
      const [area, chevron] = [await box(field), await box(field.locator("svg").last())]
      expect(area.x + area.width - (chevron.x + chevron.width), `${area.height} tall`).toBeCloseTo(chevron.y - area.y, 0)
    }
  })

  test("its heights match Button's sizes, 28 · 32 · 36 · 40, and the pill is round", async ({ page }) => {
    await openSink(page)
    const sizes = variant(page, "sizes")
    const heights = []
    for (const size of ["xs", "sm", "default", "lg"]) heights.push((await box(sizes.getByRole("combobox", { name: `Rows per page, ${size}`, exact: true }))).height)
    expect(heights).toEqual([28, 32, 36, 40])
    const pill = surface(sizes.getByRole("combobox", { name: "Rows per page, default pill" }))
    expect(parseFloat(await css(pill, "border-top-left-radius"))).toBeGreaterThanOrEqual(18)
  })

  test("the chevron is 16px (14 at xs), at the end, and lets the click through to the select", async ({ page }) => {
    await openSink(page)
    const select = variant(page, "demo").getByRole("combobox", { name: "Country" })
    const chevron = surface(select).locator("[data-slot=native-select-icon]")
    const c = await box(chevron)
    const s = await box(select)
    expect([c.width, c.height]).toEqual([16, 16])
    expect(s.x + s.width - (c.x + c.width)).toBe(10)
    expect(await css(chevron, "pointer-events")).toBe("none")
    const xs = surface(variant(page, "sizes").getByRole("combobox", { name: "Rows per page, xs", exact: true })).locator("[data-slot=native-select-icon]")
    expect((await box(xs)).width).toBe(14)
  })

  test("focus draws the close outline on the surface: 2px, -1px offset, --ring", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    await openSink(page)
    const select = variant(page, "demo").getByRole("combobox", { name: "Country" })
    // Forward and back: the select is the page's first stop, and Shift+Tab from it would
    // leave the page (Firefox does not come back on the next Tab).
    await select.focus()
    await page.keyboard.press("Tab")
    await page.keyboard.press("Shift+Tab")
    await expect(select).toBeFocused()
    const outer = surface(select)
    expect(await css(outer, "outline-style")).toBe("solid")
    expect(await css(outer, "outline-width")).toBe("2px")
    expect(await css(outer, "outline-offset")).toBe("-1px")
    expect(await css(outer, "outline-color")).toBe(await resolveColor(page, "var(--ring)"))
  })

  for (const mode of ["light", "dark"] as const) {
    test(`under the pointer soft darkens its ring, outline fills --accent and secondary --secondary-hover · ${mode}`, async ({ page, isMobile }) => {
      test.skip(isMobile, "no hover on touch")
      await openSink(page, mode)
      const v = variant(page, "variants")
      const soft = surface(v.getByRole("combobox", { name: "Sort, soft" }))
      const rest = await css(soft, "box-shadow")
      await soft.hover()
      expect(await css(soft, "box-shadow")).not.toBe(rest)
      const outline = surface(v.getByRole("combobox", { name: "Sort, outline" }))
      await outline.hover()
      expect(await css(outline, "background-color")).toBe(await resolveFill(page, "var(--accent)"))
      const secondary = surface(v.getByRole("combobox", { name: "Sort, secondary" }))
      await secondary.hover()
      expect(await css(secondary, "background-color")).toBe(await resolveFill(page, "var(--secondary-hover)"))
    })
  }

  test("invalid turns each surface's edge --destructive, and the outline red on focus", async ({ page }) => {
    await openSink(page)
    const red = await resolveColor(page, "var(--destructive)")
    const soft = variant(page, "invalid").getByRole("combobox", { name: "Plan" })
    expect(await css(surface(soft), "box-shadow")).toContain(red)
    const outline = surface(variant(page, "invalid variants").getByRole("combobox", { name: "Invalid outline" }))
    expect(await css(outline, "border-top-color")).toBe(red)
    const secondary = surface(variant(page, "invalid variants").getByRole("combobox", { name: "Invalid secondary" }))
    expect(await css(secondary, "box-shadow")).toContain(red)
    await soft.focus()
    expect(await css(surface(soft), "outline-color")).toBe(red)
  })

  test("a placeholder reads muted while chosen, and the chosen value in --foreground", { tag: "@enhancement" }, async ({ page }) => {
    await openSink(page)
    const select = variant(page, "groups").getByRole("combobox", { name: "Timezone" })
    expect(await css(select, "color")).toBe(await resolveColor(page, "var(--muted-foreground)"))
    await select.selectOption("Europe/Paris")
    expect(await css(select, "color")).toBe(await resolveColor(page, "var(--foreground)"))
  })

  test("disabled fades the surface to 60% and points not-allowed", async ({ page }) => {
    await openSink(page)
    const select = variant(page, "disabled").getByRole("combobox", { name: "Region" })
    expect(await css(surface(select), "opacity")).toBe("0.6")
    expect(await css(select, "cursor")).toBe("not-allowed")
    await expect(select).toBeDisabled()
  })

  test("the controlled select reports each choice", async ({ page }) => {
    await openSink(page)
    await variant(page, "controlled").getByRole("combobox").selectOption("oldest")
    await expect(page.getByTestId("controlled-value")).toHaveText("oldest")
  })

  test("in a ButtonGroup the select's end corners are square and it shares one seam with the field", async ({ page }) => {
    await openSink(page)
    const group = variant(page, "button group")
    const currency = surface(group.getByRole("combobox", { name: "Currency" }))
    expect(await css(currency, "border-start-end-radius")).toBe("0px")
    expect(await css(currency, "border-start-start-radius")).toBe("8px")
    const amount = group.getByRole("textbox", { name: "Amount" }).locator("xpath=ancestor::*[@data-slot='input'][1]")
    expect((await box(amount)).x - ((await box(currency)).x + (await box(currency)).width)).toBe(-1)
  })

  test("text is 16px on a phone and 14px from md up", async ({ page }) => {
    await openSink(page)
    const select = variant(page, "demo").getByRole("combobox", { name: "Country" })
    await page.setViewportSize({ width: 390, height: 800 })
    expect(await css(select, "font-size")).toBe("16px")
    await page.setViewportSize({ width: 1024, height: 800 })
    expect(await css(select, "font-size")).toBe("14px")
  })

  test("in forced colors the surface keeps a CanvasText edge, and a disabled one GrayText at full strength", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    expect(await css(surface(variant(page, "demo").getByRole("combobox")), "border-top-style")).toBe("solid")
    const disabled = surface(variant(page, "disabled").getByRole("combobox"))
    expect(await css(disabled, "border-top-color")).toBe(await resolveColor(page, "GrayText"))
    expect(await css(disabled, "opacity")).toBe("1")
  })

  test("in RTL the chevron sits at the start's opposite end, the left", async ({ page }) => {
    await openSink(page)
    const select = variant(page, "rtl").getByRole("combobox")
    const c = await box(surface(select).locator("[data-slot=native-select-icon]"))
    const s = await box(select)
    expect(c.x - s.x).toBe(10)
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
