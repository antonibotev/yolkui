import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Toolbar in a real browser, what jsdom cannot do or measure: the bar and item sizes,
// separators, the resting colour of a ghost button, the scroll and fades when a row
// does not fit (both orientations and RTL), focus on a click and on entry, forced
// colors, the soft bar on dark, and 320px. The rest of its list is in
// tests/toolbar.test.tsx.

const sink = "/fixtures/toolbar/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

/** A colour once the transition has run out, never one in between. */
async function settled(locator: Locator, property: string) {
  await locator.evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)))
  return css(locator, property)
}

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

function resolveText(page: Page, value: string) {
  return page.evaluate((v) => {
    const probe = document.createElement("div")
    probe.style.color = v
    document.body.append(probe)
    const out = getComputedStyle(probe).color
    probe.remove()
    return out
  }, value)
}

const scrollerOf = (toolbar: Locator) => toolbar.locator("xpath=..")

test.describe("Toolbar", () => {
  test("items take the toolbar's size, 28 · 32 · 36 · 40, 4 apart, and the outline bar is 8 taller", async ({ page }) => {
    await openSink(page)
    const heights = []
    for (const size of ["xs", "sm", "default", "lg"]) {
      const bar = variant(page, "sizes").getByRole("toolbar", { name: `Size ${size}` })
      const [bold, link, comment] = await bar.getByRole("button").all()
      const b = await box(bold)
      expect(b.width, `${size} icon toggle is square`).toBe(b.height)
      expect((await box(link)).height).toBe(b.height)
      expect((await box(comment)).height).toBe(b.height)
      expect((await box(bar)).height, `${size} bar`).toBe(b.height + 8)
      heights.push(b.height)
    }
    expect(heights).toEqual([28, 32, 36, 40])
    const demo = variant(page, "demo").getByRole("toolbar")
    const bold = await box(demo.getByRole("button", { name: "Bold" }))
    const italic = await box(demo.getByRole("button", { name: "Italic" }))
    expect(italic.x - (bold.x + bold.width)).toBe(4)
  })

  test("a separator is one pixel, 16 long beside 28 and 32, 20 beside 36 and 40, and horizontal in a vertical bar", async ({ page }) => {
    await openSink(page)
    const lengths = []
    for (const size of ["xs", "sm", "default", "lg"]) {
      const sep = variant(page, "sizes").getByRole("toolbar", { name: `Size ${size}` }).getByRole("separator")
      const b = await box(sep)
      expect(b.width).toBe(1)
      lengths.push(b.height)
    }
    expect(lengths).toEqual([16, 16, 20, 20])
    const sep = await box(variant(page, "vertical").getByRole("separator"))
    expect([sep.width, sep.height]).toEqual([16, 1])
  })

  for (const theme of ["light", "dark"] as const) {
    test(`a ghost button rests at the muted colour and comes to full strength under the pointer · ${theme}`, async ({ page, isMobile }) => {
      test.skip(isMobile, "no hover on touch")
      await openSink(page, theme)
      const comment = variant(page, "demo").getByRole("button", { name: "Comment" })
      expect(await settled(comment, "color")).toBe(await resolveText(page, "var(--muted-foreground)"))
      await comment.hover()
      expect(await settled(comment, "color")).toBe(await resolveText(page, "var(--foreground)"))
    })
  }

  test("on dark the soft bar lifts its items' hover a step, so it never sinks into the bar", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on touch")
    await openSink(page, "dark")
    const soft = variant(page, "variants").getByRole("toolbar", { name: "Formatting, soft" })
    const italic = soft.getByRole("button", { name: "Italic" })
    await italic.hover()
    expect(await settled(italic, "background-color")).toBe(await resolveFill(page, "var(--soft-hover)"))
    expect(await settled(italic, "background-color")).not.toBe(await css(soft, "background-color"))
  })

  test("a row that does not fit scrolls sideways with a fade, and the arrows bring each item into view", async ({ page }) => {
    await openSink(page)
    const bar = variant(page, "overflow").getByRole("toolbar")
    const scroller = scrollerOf(bar)
    await expect(scroller).toHaveAttribute("data-fade", "right")
    expect(await scroller.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
    await page.keyboard.press("Tab")
    await bar.getByRole("button").first().focus()
    await page.keyboard.press("End")
    const last = bar.getByRole("button", { name: "Narrow last" })
    await expect(last).toBeFocused()
    await expect(scroller).toHaveAttribute("data-fade", "left")
    const s = await box(scroller)
    const l = await box(last)
    expect(l.x + l.width).toBeLessThanOrEqual(s.x + s.width)
    expect(await page.evaluate(() => window.scrollX)).toBe(0)
    await page.keyboard.press("Home")
    await expect(scroller).toHaveAttribute("data-fade", "right")
  })

  test("a click on an item half under the fade presses it, and the row stays where it was", async ({ page, isMobile }) => {
    test.skip(isMobile, "a tap focuses nothing on iOS, so nothing scrolls")
    await openSink(page)
    await variant(page, "overflow").scrollIntoViewIfNeeded()
    const bar = variant(page, "overflow").getByRole("toolbar")
    const scroller = scrollerOf(bar)
    const s = await box(scroller)
    let edge: Locator | undefined
    for (const item of await bar.getByRole("button").all()) {
      const b = await box(item)
      if (b.x < s.x + s.width && b.x + b.width > s.x + s.width) edge = item
    }
    expect(edge, "an item cut by the right edge").toBeDefined()
    const b = await box(edge!)
    await page.mouse.click(b.x + 4, b.y + b.height / 2)
    await expect(edge!).toHaveAttribute("aria-pressed", "true")
    expect(await scroller.evaluate((el) => el.scrollLeft)).toBe(0)
  })

  test("a vertical bar taller than its box scrolls up and down with a fade", async ({ page }) => {
    await openSink(page)
    const bar = variant(page, "overflow vertical").getByRole("toolbar")
    const scroller = scrollerOf(bar)
    await expect(scroller).toHaveAttribute("data-fade", "bottom")
    await bar.getByRole("button").first().focus()
    await page.keyboard.press("End")
    await expect(bar.getByRole("button", { name: "Rail 8" })).toBeFocused()
    await expect(scroller).toHaveAttribute("data-fade", "top")
  })

  test("in RTL the row starts on the right, fades on the left, and ArrowLeft moves to the next item", async ({ page }) => {
    await openSink(page)
    const bar = variant(page, "rtl").getByRole("toolbar")
    const scroller = scrollerOf(bar)
    await expect(scroller).toHaveAttribute("data-fade", "left")
    const [first, second] = await bar.getByRole("button").all()
    expect((await box(first)).x).toBeGreaterThan((await box(second)).x)
    await first.focus()
    await page.keyboard.press("ArrowLeft")
    await expect(second).toBeFocused()
    await page.keyboard.press("End")
    await expect(scroller).toHaveAttribute("data-fade", "right")
  })

  test("Tab enters on the first item that is not disabled; a click on the disabled one never sends focus to another", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    await openSink(page)
    const section = variant(page, "disabled first")
    const before = page.locator('section[data-variant="menu"]').getByRole("button").last()
    await before.focus()
    await page.keyboard.press("Tab")
    // The sizes and links sections come between; walk Tab until the toolbar is reached.
    const open = section.getByRole("button", { name: "Open italic" })
    for (let i = 0; i < 10 && !(await open.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab")
    await expect(open).toBeFocused()
    test.skip(isMobile, "a tap focuses nothing on iOS")
    await page.mouse.click(0, 0)
    const locked = section.getByRole("button", { name: "Locked bold" })
    await locked.click({ force: true })
    await expect(open).not.toBeFocused()
    await expect(locked).toHaveAttribute("aria-pressed", "false")
  })

  test("a disabled button fades to 60%, points not-allowed and shows its reason", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    await openSink(page)
    const rewrite = variant(page, "disabled").getByRole("button", { name: "Rewrite" })
    expect(await css(rewrite, "opacity")).toBe("0.6")
    expect(await css(rewrite, "cursor")).toBe("not-allowed")
    test.skip(isMobile, "tooltips open on hover and focus")
    await rewrite.hover()
    await expect(page.getByRole("tooltip")).toHaveText("Select some text first")
  })

  test("in forced colors the outline and soft bars and the separators are CanvasText", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const text = await resolveColor(page, "CanvasText")
    for (const name of ["Formatting, outline", "Formatting, soft"]) {
      const bar = variant(page, "variants").getByRole("toolbar", { name })
      expect(await css(bar, "border-top-color"), name).toBe(text)
      expect(await css(bar, "border-top-width"), name).toBe("1px")
      expect(await css(bar.getByRole("separator"), "background-color"), name).toBe(text)
    }
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
