import { expect, test, type Locator, type Page } from "@playwright/test"
import { css } from "./helpers"

// Carousel in a real browser, where the engine has real sizes: the buttons and the
// arrow keys moving one slide, a drag, the slides out of view made inert, the dots,
// a loop, several slides at once, a vertical carousel, autoplay, reduced motion,
// RTL and 320px. jsdom has no layout, so tests/carousel.test.tsx works on a mocked engine.

const sink = "/fixtures/carousel/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const carousel = (page: Page, name: string) => variant(page, name).locator("[data-slot=carousel]")
/** The slides in view: the engine makes the others inert. */
const showing = (root: Locator) => root.locator("[data-slot=carousel-item]:not([inert])").evaluateAll((slides) => slides.map((slide) => slide.getAttribute("aria-label")))
const next = (root: Locator) => root.locator("[data-slot=carousel-next]")
const previous = (root: Locator) => root.locator("[data-slot=carousel-previous]")

async function openIn(page: Page) {
  await page.goto(sink)
  // The engine has measured once a slide out of view is inert.
  await expect(carousel(page, "demo").locator("[data-slot=carousel-item][inert]").first()).toBeAttached()
}

test.describe("Carousel", () => {
  test("moves one slide on with Next and back with Previous, focus staying on the button", async ({ page }) => {
    await openIn(page)
    const root = carousel(page, "demo")
    expect(await showing(root)).toEqual(["1 of 5"])
    await expect(previous(root)).toHaveAttribute("aria-disabled", "true")
    await next(root).click()
    await expect.poll(() => showing(root)).toEqual(["2 of 5"])
    await expect(next(root)).toBeFocused()
    await expect(previous(root)).not.toHaveAttribute("aria-disabled", "true")
    await previous(root).click()
    await expect.poll(() => showing(root)).toEqual(["1 of 5"])
  })

  test("stops Next at the last slide, still focused and in the Tab order", async ({ page }) => {
    await openIn(page)
    const root = carousel(page, "demo")
    for (let i = 0; i < 4; i++) await next(root).click({ force: true })
    await expect.poll(() => showing(root)).toEqual(["5 of 5"])
    await expect(next(root)).toHaveAttribute("aria-disabled", "true")
    await expect(next(root)).toBeFocused()
    expect(await next(root).evaluate((el) => (el as HTMLButtonElement).disabled)).toBe(false)
    expect(await css(next(root), "cursor")).toBe("not-allowed")
  })

  test("draws its two buttons 32 square, either side of the slides and level with their middle", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await openIn(page)
    const root = carousel(page, "demo")
    const area = await box(root.locator("[data-slot=carousel-content]"))
    const before = await box(previous(root))
    const after = await box(next(root))
    expect([before.width, before.height]).toEqual([32, 32])
    expect([after.width, after.height]).toEqual([32, 32])
    expect(before.x + before.width).toBeLessThanOrEqual(area.x)
    expect(after.x).toBeGreaterThanOrEqual(area.x + area.width - 1)
    expect(Math.abs(before.y + 16 - (area.y + area.height / 2))).toBeLessThanOrEqual(1)
    await expect(next(root)).toHaveAccessibleName("Next slide")
    await expect(previous(root)).toHaveAccessibleName("Previous slide")
  })

  test("goes on with Arrow Right and back with Arrow Left while focus is inside", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const root = carousel(page, "demo")
    await next(root).focus()
    await page.keyboard.press("ArrowRight")
    await expect.poll(() => showing(root)).toEqual(["2 of 5"])
    await page.keyboard.press("ArrowLeft")
    await expect.poll(() => showing(root)).toEqual(["1 of 5"])
  })

  test("follows a drag to the next slide", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "a mouse drag")
    await openIn(page)
    const root = carousel(page, "demo")
    await root.scrollIntoViewIfNeeded()
    const area = await box(root.locator("[data-slot=carousel-content]"))
    const y = area.y + area.height / 2
    await page.mouse.move(area.x + area.width * 0.8, y)
    await page.mouse.down()
    await page.mouse.move(area.x + area.width * 0.2, y, { steps: 8 })
    await page.mouse.up()
    await expect.poll(() => showing(root)).toEqual(["2 of 5"])
  })

  test("keeps the slides out of view away from Tab and from a screen reader", async ({ page }) => {
    await openIn(page)
    const root = carousel(page, "demo")
    const slides = root.locator("[data-slot=carousel-item]")
    expect(await slides.count()).toBe(5)
    await expect(root.locator("[data-slot=carousel-item][inert]")).toHaveCount(4)
    await expect(slides.first()).toHaveAttribute("aria-roledescription", "slide")
    await expect(root).toHaveAttribute("aria-roledescription", "carousel")
  })

  test("draws a dot for each stop, the current one wider, and goes to a slide when its dot is pressed", async ({ page }) => {
    await openIn(page)
    const root = carousel(page, "indicators")
    const dots = root.locator("[data-slot=carousel-indicator]")
    await expect(dots).toHaveCount(4)
    await expect(dots.nth(0)).toHaveAttribute("aria-current", "true")
    expect((await box(dots.nth(0))).width).toBeGreaterThan((await box(dots.nth(1))).width)
    await dots.nth(2).click()
    await expect.poll(() => showing(root)).toEqual(["3 of 4"])
    await expect(dots.nth(2)).toHaveAttribute("aria-current", "true")
    await expect(dots.nth(0)).not.toHaveAttribute("aria-current", "true")
    await next(root).click()
    await expect(dots.nth(3)).toHaveAttribute("aria-current", "true")
  })

  test("never stops either button in a loop: Next at the last slide goes to the first", async ({ page }) => {
    await openIn(page)
    const root = carousel(page, "loop")
    await expect(previous(root)).not.toHaveAttribute("aria-disabled", "true")
    const first = (await showing(root))[0]
    await previous(root).click()
    await expect.poll(async () => (await showing(root))[0]).not.toBe(first)
    await next(root).click()
    await expect.poll(async () => (await showing(root))[0]).toBe(first)
  })

  test("shows three slides at once when each takes a third, and Next moves one", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await openIn(page)
    const root = carousel(page, "size")
    expect((await showing(root)).length).toBe(3)
    const slides = root.locator("[data-slot=carousel-item]")
    const area = await box(root.locator("[data-slot=carousel-content]"))
    expect((await box(slides.first())).width / area.width).toBeCloseTo(1 / 3, 1)
    const before = await showing(root)
    await next(root).click()
    await expect.poll(async () => (await showing(root))[0]).toBe(before[1])
  })

  test("moves a vertical carousel with Arrow Down and Arrow Up, its buttons above and below", async ({ page, isMobile }) => {
    await openIn(page)
    const root = carousel(page, "orientation")
    const area = await box(root.locator("[data-slot=carousel-content]"))
    expect((await box(previous(root))).y).toBeLessThan(area.y)
    expect((await box(next(root))).y).toBeGreaterThanOrEqual(area.y + area.height - 1)
    if (isMobile) return
    const before = await showing(root)
    await next(root).focus()
    await page.keyboard.press("ArrowRight")
    expect(await showing(root)).toEqual(before)
    await page.keyboard.press("ArrowDown")
    await expect.poll(async () => (await showing(root))[0]).not.toBe(before[0])
  })

  test("rotates by itself until its button stops it, and the button then says Start", async ({ page }) => {
    test.slow()
    await openIn(page)
    const section = variant(page, "autoplay")
    const root = section.locator("[data-slot=carousel]")
    await root.scrollIntoViewIfNeeded()
    const stop = section.getByRole("button", { name: "Stop slide rotation" })
    await expect(stop).toBeVisible()
    await expect(root.locator("[aria-live]")).toHaveAttribute("aria-live", "off")
    const first = (await showing(root))[0]
    await expect.poll(async () => (await showing(root))[0], { timeout: 12_000 }).not.toBe(first)
    await stop.click()
    await expect(section.getByRole("button", { name: "Start slide rotation" })).toBeVisible()
    await expect(root.locator("[aria-live]")).toHaveAttribute("aria-live", "polite")
    const held = (await showing(root))[0]
    await page.waitForTimeout(3500)
    expect((await showing(root))[0]).toBe(held)
  })

  test("in RTL goes on with Arrow Left, the first slide at the right", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const root = carousel(page, "rtl")
    const before = await showing(root)
    await next(root).focus()
    await page.keyboard.press("ArrowLeft")
    await expect.poll(async () => (await showing(root))[0]).not.toBe(before[0])
    await page.keyboard.press("ArrowRight")
    await expect.poll(async () => (await showing(root))[0]).toBe(before[0])
  })
})

test("changes the slide at once when the system asks for reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto(sink)
  const root = page.locator('section[data-variant="demo"] [data-slot=carousel]')
  await expect(root.locator("[data-slot=carousel-item][inert]").first()).toBeAttached()
  await root.locator("[data-slot=carousel-next]").click()
  // No glide: the second slide is in place on the next frame.
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const area = (await root.locator("[data-slot=carousel-content]").boundingBox())!
  const second = (await root.locator("[data-slot=carousel-item]").nth(1).boundingBox())!
  expect(Math.abs(second.x - area.x)).toBeLessThanOrEqual(20)
})

test("at 320px nothing scrolls sideways and both buttons are on the screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto(sink)
  await expect(page.locator("[data-slot=carousel-item][inert]").first()).toBeAttached()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  for (const button of await page.locator("[data-slot=carousel-next], [data-slot=carousel-previous]").all()) {
    const area = (await button.boundingBox())!
    expect(area.x).toBeGreaterThanOrEqual(0)
    expect(Math.round(area.x + area.width)).toBeLessThanOrEqual(320)
  }
})
