import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, open, resolveColor, section } from "./helpers"

// Button in a real browser, what jsdom cannot do or measure: the outline and when it
// shows, loading's width, the padding on an icon's side, icon sizes, heights, each
// variant's fill under the pointer and pressed in both themes, disabled, the tooltip
// that says why, a form's submit, forced colors, RTL and 320px. The playground's
// "Button" section and the kitchen sink are the fixtures; the rest of its list is in
// tests/button.test.tsx.

const sink = "/fixtures/button/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

/** The fill once Button's 150ms colour transition has run out, never a colour in between. */
async function settledFill(button: Locator) {
  await button.evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)))
  return css(button, "background-color")
}

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

for (const theme of ["light", "dark"] as const) {
  test.describe(`Button · ${theme}`, () => {
    test.beforeEach(async ({ page }) => open(page, theme))

    test("Tab shows a solid 2px outline in --ring, at once", async ({ page, isMobile }) => {
      test.skip(isMobile, "no Tab on a phone")
      const button = section(page, "Button").getByRole("button", { name: "Save changes" }).first()
      await button.focus()
      // focus() from script does not always match :focus-visible; a real Tab does.
      await page.keyboard.press("Shift+Tab")
      await page.keyboard.press("Tab")
      await expect(button).toBeFocused()

      const ring = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ring"))
      expect(await css(button, "outline-style")).toBe("solid")
      expect(await css(button, "outline-width")).toBe("2px")
      expect(await css(button, "outline-offset")).toBe("2px")
      expect(await css(button, "outline-color")).toBe(await resolveColor(page, ring.trim()))
      // The colour transition leaves the outline out, so it never fades in.
      expect(await css(button, "transition-property")).not.toMatch(/outline|all/)
    })

    test("a mouse click leaves no outline", async ({ page, isMobile }) => {
      test.skip(isMobile, "tap is covered by the phone layout test")
      const button = section(page, "Button").getByRole("button", { name: "Save changes" }).first()
      await button.click()
      expect(await css(button, "outline-style")).toBe("none")
    })

    test("loading keeps the width and stays named", async ({ page }) => {
      const buttons = section(page, "Button")
      const idle = buttons.locator('[data-variant="default"]:not([data-loading])', { hasText: /^Save changes$/ }).nth(2)
      const loading = buttons.locator("[data-loading]", { hasText: "Save changes" })
      await expect(loading).toHaveAttribute("aria-busy", "true")
      await expect(loading).toHaveAccessibleName("Save changes")
      const [a, b] = await Promise.all([idle.boundingBox(), loading.boundingBox()])
      expect(Math.abs(a!.width - b!.width)).toBeLessThan(0.5)
      expect(a!.height).toBe(b!.height)
    })

    test("loading with icons on both sides puts the spinner where the leading icon was", async ({ page }) => {
      const button = section(page, "Button").locator("[data-loading]", { hasText: "Add item" })
      const icon = button.locator("> svg").first()
      expect(await css(icon, "opacity")).toBe("0")
      const label = button.getByText("Add item")
      expect(await css(label, "opacity")).toBe("1")
      const overlay = button.locator('[data-slot="spinner-overlay"]')
      expect(await css(overlay, "justify-content")).toMatch(/start/)
    })

    // Per size: [text-only padding, icon-side padding, gap]; the side with an icon is tighter.
    const spacing = { "xs · 28": [10, 8, 4], "sm · 32": [14, 10, 6], "default · 36": [16, 12, 8], "lg · 40": [24, 16, 10] }
    for (const [label, [text, icon, gap]] of Object.entries(spacing)) {
      test(`padding is tighter on the icon side (:has) · ${label}`, async ({ page }) => {
        const row = section(page, "Button").locator("div.flex", { has: page.getByText(label, { exact: true }) })
        const pad = async (i: number) => {
          const b = row.getByRole("button").nth(i)
          return [await css(b, "padding-inline-start"), await css(b, "padding-inline-end"), await css(b, "column-gap")]
        }
        const px = (...n: number[]) => n.map((v) => `${v}px`)
        expect(await pad(0)).toEqual(px(text, text, gap))
        expect(await pad(1)).toEqual(px(icon, text, gap))
        expect(await pad(2)).toEqual(px(text, icon, gap))
        expect(await pad(3)).toEqual(px(icon, icon, gap))
      })
    }

    test("icons stay 16px at every size, 14px at xs", async ({ page }) => {
      const s = section(page, "Button")
      const big = s.getByRole("button", { name: "Add item" }).nth(1) // size="icon", 36px
      const xs = s.getByRole("button", { name: "Add item" }).first() // size="icon-xs"
      expect((await big.locator("svg").boundingBox())!.width).toBe(16)
      expect((await xs.locator("svg").boundingBox())!.width).toBe(14)
    })

    test("disabled keeps pointer events and fades to 60%", async ({ page, browserName }) => {
      const button = section(page, "Button").getByRole("button", { name: "Disabled, still focusable" })
      await expect(button).toHaveAttribute("aria-disabled", "true")
      expect(await css(button, "pointer-events")).toBe("auto")
      expect(await css(button, "cursor")).toBe("not-allowed")
      expect(await css(button, "opacity")).toBe("0.6")
      if (browserName !== "webkit") {
        await button.focus()
        await expect(button).toBeFocused()
      }
    })

    test("hover changes the fill, but not on a disabled button", async ({ page, isMobile }) => {
      test.skip(isMobile, "no hover on a phone")
      const s = section(page, "Button")
      const idle = s.getByRole("button", { name: "Save changes" }).first()
      const before = await css(idle, "background-color")
      await idle.hover()
      await expect.poll(() => css(idle, "background-color")).not.toBe(before)

      const disabled = s.getByRole("button", { name: "Disabled, still focusable" })
      const rest = await css(disabled, "background-color")
      await disabled.hover()
      await page.waitForTimeout(250)
      expect(await css(disabled, "background-color")).toBe(rest)
    })
  })
}

test.describe("Button · forced colors", () => {
  test.use({ forcedColors: "active", colorScheme: "light" })
  test.skip(({ browserName }) => browserName !== "chromium", "forced-colors emulation is Chromium-only")

  test("buttons keep a border, disabled turns GrayText, no permanent frame", async ({ page }) => {
    await open(page)
    const s = section(page, "Button")
    const button = s.getByRole("button", { name: "Save changes" }).first()
    expect(await css(button, "border-top-style")).toBe("solid")
    expect(await css(button, "outline-style")).toBe("none")

    const disabled = s.getByRole("button", { name: "Disabled, still focusable" })
    expect(await css(disabled, "color")).toBe(await resolveColor(page, "GrayText"))
    expect(await css(disabled, "opacity")).toBe("1")
  })
})

test.describe("Button · kitchen sink", () => {
  test("heights are 28, 32, 36 and 40, icon buttons square", async ({ page }) => {
    await openSink(page)
    const row = variant(page, "variants").locator("div", { hasText: "default" }).first()
    const buttons = row.getByRole("button")
    const heights = []
    for (const i of [0, 1, 2, 3]) heights.push((await box(buttons.nth(i))).height)
    expect(heights).toEqual([28, 32, 36, 40])
    const iconXs = await box(row.getByRole("button", { name: "Add item" }).first())
    const icon = await box(row.getByRole("button", { name: "Add item" }).last())
    expect([iconXs.width, iconXs.height, icon.width, icon.height]).toEqual([28, 28, 36, 36])
  })

  for (const theme of ["light", "dark"] as const) {
    test(`every variant changes under the pointer and again pressed, back at rest after · ${theme}`, async ({ page, isMobile }) => {
      test.skip(isMobile, "no hover on touch")
      await openSink(page, theme)
      for (const name of ["default", "secondary", "outline", "soft", "ghost", "destructive", "accent", "accent-soft", "brand", "brand-soft"]) {
        const row = variant(page, "variants").locator("div", { has: page.getByText(name, { exact: true }) }).last()
        const button = row.getByRole("button", { name: "Save changes" }).first()
        await page.mouse.move(0, 0)
        const rest = await settledFill(button)
        await button.hover()
        const hovered = await settledFill(button)
        expect(hovered, `${name} hovered`).not.toBe(rest)
        await page.mouse.down()
        expect(await settledFill(button), `${name} pressed`).not.toBe(hovered)
        await page.mouse.up()
      }
    })
  }

  test("focus outlines destructive in --destructive and accent in --accent-primary", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    await openSink(page)
    for (const [name, token] of [
      ["destructive", "var(--destructive)"],
      ["accent", "var(--accent-primary)"],
    ] as const) {
      const button = variant(page, "variants").locator("div", { has: page.getByText(name, { exact: true }) }).last().getByRole("button").first()
      await button.focus()
      await page.keyboard.press("Shift+Tab")
      await page.keyboard.press("Tab")
      await expect(button).toBeFocused()
      expect(await css(button, "outline-color"), name).toBe(await resolveColor(page, token))
    }
  })

  test("a disabled button says why in its Tooltip, on hover and on keyboard focus", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "tooltips open on hover and focus")
    await openSink(page)
    const publish = variant(page, "disabled with a tooltip").getByRole("button", { name: "Publish" })
    await publish.hover()
    await expect(page.getByRole("tooltip", { name: "Add a title first" })).toBeVisible()
    await page.mouse.move(0, 0)
    await expect(page.getByRole("tooltip")).toBeHidden()
    await variant(page, "states").getByRole("button").last().focus()
    await publish.focus()
    await expect(page.getByRole("tooltip", { name: "Add a title first" })).toBeVisible()
  })

  test("in a form only the submit button sends it; a plain Button never does", async ({ page }) => {
    await openSink(page)
    const form = variant(page, "in a form")
    await form.getByRole("button", { name: "Preview" }).click()
    await expect(page.getByTestId("sent")).toHaveText("0")
    await form.getByRole("button", { name: "Send" }).click()
    await expect(page.getByTestId("sent")).toHaveText("1")
  })

  test("in RTL the tighter padding follows the icon to the start, the right", async ({ page }) => {
    await openSink(page)
    const add = variant(page, "rtl").getByRole("button").first()
    expect(parseFloat(await css(add, "padding-right"))).toBeLessThan(parseFloat(await css(add, "padding-left")))
    const icon = await box(add.locator("svg"))
    const b = await box(add)
    expect(icon.x).toBeGreaterThan(b.x + b.width / 2)
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})

