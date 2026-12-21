import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Drawer in a real browser, what jsdom cannot do or measure: the edge it sits on, its
// size and corners, the slide, where a click lands, the scroll lock, focus as the
// browser moves it, a finger taking it away, snap points, the nested stack, RTL,
// forced colors and 320px. The rest of its list is in tests/drawer.test.tsx.

const box = async (locator: Locator) => (await locator.boundingBox())!

async function openFixture(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto("/fixtures/drawer")
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

/** The drawer has stopped sliding, so its box is final. */
async function settled(drawer: Locator) {
  await expect(drawer).toBeVisible()
  await expect(drawer).not.toHaveAttribute("data-starting-style", /.*/)
  await drawer.page().evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {}))))
}

async function openDrawer(page: Page, trigger: string, title: string) {
  await page.getByRole("button", { name: trigger, exact: true }).click()
  const drawer = page.getByRole("dialog", { name: title })
  await settled(drawer)
  return drawer
}

const rename = (page: Page) => openDrawer(page, "Rename", "Rename project")

const radii = (drawer: Locator) =>
  drawer.evaluate((el) => {
    const style = getComputedStyle(el)
    return [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius].join(" ")
  })

test.describe("Drawer", () => {
  test("keeps Tab and Shift+Tab inside the drawer as the browser moves focus, starting on the drawer itself", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openFixture(page)
    const drawer = await rename(page)
    await expect(drawer).toBeFocused()
    const stops = [drawer.getByRole("textbox", { name: "Name" }), drawer.getByRole("button", { name: "Save" }), drawer.getByRole("button", { name: "Cancel" })]
    for (const stop of stops) {
      await page.keyboard.press("Tab")
      await expect(stop).toBeFocused()
    }
    await page.keyboard.press("Tab")
    await expect(stops[0]).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(stops[2]).toBeFocused()
  })

  test("stops a click from reaching the page behind: it lands on the backdrop and closes the drawer", async ({ page }) => {
    await openFixture(page)
    const behind = page.getByRole("button", { name: "Behind" })
    const target = await box(behind)
    await rename(page)
    await page.mouse.click(target.x + target.width / 2, target.y + target.height / 2)
    await expect(page.getByRole("dialog")).toBeHidden()
    await expect(page.getByLabel("Clicks behind")).toHaveText("0")
  })

  test("covers the page with a backdrop, darker in dark mode", async ({ page }) => {
    for (const [theme, alpha] of [
      ["light", 0.2],
      ["dark", 0.7],
    ] as const) {
      await openFixture(page, theme)
      await rename(page)
      const backdrop = page.locator("[data-slot=drawer-overlay]")
      const colour = (await css(backdrop, "background-color")).match(/[\d.]+/g)!.map(Number)
      expect(colour.slice(0, 3), theme).toEqual([0, 0, 0])
      expect(colour[3], theme).toBeCloseTo(alpha, 2)
      expect(await css(backdrop, "opacity")).toBe("1")
      expect(await css(backdrop, "backdrop-filter")).toBe("none")
      const size = page.viewportSize()!
      const area = await box(backdrop)
      expect(area.width).toBe(size.width)
      expect(area.height).toBeGreaterThanOrEqual(size.height)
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

  test("is a bottom sheet by default: across the bottom, as tall as its content, 16 corners on top only", async ({ page }) => {
    await openFixture(page)
    const drawer = await rename(page)
    const size = page.viewportSize()!
    const area = await box(drawer)
    expect(area.x).toBe(0)
    expect(area.width).toBe(size.width)
    expect(Math.round(area.y + area.height)).toBe(size.height)
    expect(area.height).toBeLessThan(size.height - 96)
    expect(await radii(drawer)).toBe("16px 16px 0px 0px")
    // As tall as what is inside it: the header, the field and the footer.
    const content = await box(drawer.locator("[data-slot=drawer-content]"))
    expect(Math.round(content.height)).toBe(Math.round(area.height))
    const footer = await box(drawer.locator("[data-slot=drawer-footer]"))
    expect(Math.round(footer.y + footer.height)).toBe(size.height)
  })

  test("wears Dialog's surface: the popover fill, a hairline and the dialog shadow", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openFixture(page, theme)
      const drawer = await rename(page)
      expect(await css(drawer, "background-color")).toBe(await resolveColor(page, "var(--popover)"))
      const shadow = await css(drawer, "box-shadow")
      expect(shadow).not.toBe("none")
      // The hairline is a 1px ring, drawn as the first shadow.
      expect(shadow).toMatch(/0px 0px 0px 1px/)
    }
  })

  test("sits on the edge it is told to, the two corners away from that edge rounded 16", async ({ page }) => {
    await openFixture(page)
    const size = page.viewportSize()!
    const sides = [
      ["Bottom", "16px 16px 0px 0px"],
      ["Top", "0px 0px 16px 16px"],
      ["Left", "0px 16px 16px 0px"],
      ["Right", "16px 0px 0px 16px"],
    ] as const
    for (const [side, corners] of sides) {
      const drawer = await openDrawer(page, side, `${side} drawer`)
      const area = await box(drawer)
      expect(await radii(drawer), side).toBe(corners)
      if (side === "Bottom") expect(Math.round(area.y + area.height), side).toBe(size.height)
      if (side === "Top") expect(area.y, side).toBe(0)
      if (side === "Left") expect(area.x, side).toBe(0)
      if (side === "Right") expect(Math.round(area.x + area.width), side).toBe(size.width)
      if (side === "Top" || side === "Bottom") expect(area.width, side).toBe(size.width)
      else expect(Math.round(area.height), side).toBe(size.height)
      await drawer.getByRole("button", { name: "Close" }).click()
      await expect(drawer).toBeHidden()
    }
  })

  test("makes a side drawer 384 wide from sm up and three quarters of a phone", async ({ page }) => {
    for (const [width, expected] of [
      [1280, 384],
      [400, 300],
      [320, 240],
    ]) {
      await page.setViewportSize({ width, height: 720 })
      await openFixture(page)
      const drawer = await openDrawer(page, "Right", "Right drawer")
      expect(Math.round((await box(drawer)).width), `at ${width}`).toBe(expected)
    }
  })

  test("never grows past 96 short of the screen, and its long content scrolls inside it", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 500 })
    await openFixture(page)
    const drawer = await openDrawer(page, "What is new", "What is new")
    const area = await box(drawer)
    expect(Math.round(area.height)).toBe(500 - 96)
    expect(Math.round(area.y)).toBe(96)
    const changes = drawer.getByRole("region", { name: "Changes" })
    expect(await changes.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
    // The Close button stays in view under the list.
    const close = await box(drawer.getByRole("button", { name: "Close" }))
    expect(close.y + close.height).toBeLessThanOrEqual(500)
  })

  test("slides in from its edge in about 450ms, and not at all under reduced motion", async ({ page }) => {
    await openFixture(page)
    await page.getByRole("button", { name: "Rename", exact: true }).click()
    const drawer = page.getByRole("dialog", { name: "Rename project" })
    await expect(drawer).toBeVisible()
    const durations = await drawer.evaluate((el) =>
      el.getAnimations().map((animation) => (animation.effect?.getComputedTiming().duration as number) ?? 0),
    )
    expect(Math.max(...durations)).toBe(450)
    await settled(drawer)
    await page.keyboard.press("Escape")
    await expect(drawer).toBeHidden()

    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.getByRole("button", { name: "Rename", exact: true }).click()
    await expect(drawer).toBeVisible()
    expect(await css(drawer, "transition-property")).toBe("none")
    expect(await drawer.evaluate((el) => el.getAnimations().length)).toBe(0)
    const size = page.viewportSize()!
    const area = await box(drawer)
    expect(Math.round(area.y + area.height)).toBe(size.height)
  })

  test("centres the header in a bottom drawer on a phone and starts it at the edge from md", async ({ page }) => {
    for (const [width, align] of [
      [390, "center"],
      [1280, "start"],
    ] as const) {
      await page.setViewportSize({ width, height: 720 })
      await openFixture(page)
      const drawer = await rename(page)
      expect(await css(drawer.locator("[data-slot=drawer-header]"), "text-align"), `at ${width}`).toBe(align)
      const title = drawer.getByRole("heading", { name: "Rename project" })
      expect(await css(title, "font-size")).toBe("16px")
      expect(await css(title, "font-weight")).toBe("600")
    }
  })

  test("draws the swipe handle 40 by 4 in the middle of the top edge, hidden from a screen reader", async ({ page }) => {
    await openFixture(page)
    const drawer = await openDrawer(page, "Share", "Share this project")
    const handle = drawer.locator("[data-slot=drawer-swipe-handle]")
    await expect(handle).toHaveAttribute("aria-hidden", "true")
    const bar = await handle.evaluate((el) => {
      const style = getComputedStyle(el, "::after")
      return { width: style.width, height: style.height, radius: style.borderTopLeftRadius }
    })
    expect(bar.width).toBe("40px")
    expect(bar.height).toBe("4px")
    expect(parseFloat(bar.radius)).toBeGreaterThanOrEqual(2)
    const area = await box(drawer)
    const strip = await box(handle)
    expect(Math.round(strip.y)).toBe(Math.round(area.y))
    expect(strip.width).toBe(area.width)
    expect(strip.height).toBe(12)
  })

  test("floats 8 from the edges with --drawer-inset", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 720 })
    await openFixture(page)
    const drawer = await openDrawer(page, "Floating", "Floating drawer")
    const area = await box(drawer)
    expect(area.x).toBe(8)
    expect(Math.round(area.x + area.width)).toBe(390 - 8)
    expect(Math.round(area.y + area.height)).toBe(720 - 8)
    expect(await radii(drawer)).toBe("16px 16px 16px 16px")
  })

  test("rests 192 tall at its first snap point and 96 short of the screen's top at the last", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 720 })
    await openFixture(page)
    const drawer = await openDrawer(page, "Show the route", "Route to the office")
    await expect(drawer.locator("[data-slot=drawer-swipe-handle]")).toBeVisible()
    // The drawer is at its full height; all but 192 of it waits below the edge.
    expect(Math.round((await box(drawer)).y)).toBe(720 - 192)
    // With snap points the backdrop never fades below half: the drawer is still open.
    expect(parseFloat(await css(page.locator("[data-slot=drawer-overlay]"), "opacity"))).toBeGreaterThanOrEqual(0.5)
    await drawer.getByRole("button", { name: "Show every step" }).click()
    await expect(drawer.getByRole("button", { name: "Show less" })).toBeVisible()
    await settled(drawer)
    expect(Math.round((await box(drawer)).y)).toBe(96)
    await drawer.getByRole("button", { name: "Show less" }).click()
    await expect(drawer.getByRole("button", { name: "Show every step" })).toBeVisible()
    await settled(drawer)
    expect(Math.round((await box(drawer)).y)).toBe(720 - 192)
  })

  test("steps the drawer behind back while another is open over it: 5% smaller, 16 of it showing, dimmed", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 720 })
    await openFixture(page)
    const back = await openDrawer(page, "Edit profile", "Edit profile")
    const before = await box(back)
    await back.getByRole("button", { name: "Delete account" }).click()
    const front = page.getByRole("dialog", { name: "Delete your account?" })
    await settled(front)
    const behind = page.locator("[data-slot=drawer-popup][data-nested-drawer-open]")
    await expect(behind).toHaveCount(1)
    const stepped = await box(behind)
    expect(stepped.width / before.width).toBeCloseTo(0.95, 2)
    const top = await box(front)
    expect(Math.round(top.y - stepped.y)).toBe(16)
    expect(await css(behind, "filter")).toBe("brightness(0.95)")
    await expect(page.locator("[data-slot=drawer-overlay]")).toHaveCount(1)
    // The front one closes alone, and the one behind comes back to its size.
    await front.getByRole("button", { name: "Keep it" }).click()
    await expect(front).toBeHidden()
    await settled(back)
    expect(Math.round((await box(back)).width)).toBe(Math.round(before.width))
  })

  test("leaves the page usable when not modal: no backdrop, a click behind lands, the page scrolls", async ({ page, isMobile }) => {
    await openFixture(page)
    const drawer = await openDrawer(page, "Open the inspector", "Inspector")
    await expect(page.locator("[data-slot=drawer-overlay]")).toHaveCount(0)
    await page.getByRole("button", { name: "Behind" }).click()
    await expect(page.getByLabel("Clicks behind")).toHaveText("1")
    await expect(drawer).toBeVisible()
    if (isMobile) return
    await page.mouse.move(200, 300)
    await page.mouse.wheel(0, 300)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  })

  test("in RTL sits on the left when told to, its text starting at the right", async ({ page }) => {
    await openFixture(page)
    const drawer = await openDrawer(page, "فتح القائمة", "الإعدادات")
    const area = await box(drawer)
    expect(area.x).toBe(0)
    expect(await radii(drawer)).toBe("0px 16px 16px 0px")
    expect(await css(drawer, "direction")).toBe("rtl")
    const title = await box(drawer.getByRole("heading", { name: "الإعدادات" }))
    expect(Math.round(title.x + title.width)).toBe(Math.round(area.x + area.width) - 16)
  })

  test("draws its edge and its swipe handle in CanvasText under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openFixture(page)
    const drawer = await openDrawer(page, "Share", "Share this project")
    const canvasText = await resolveColor(page, "CanvasText")
    expect(await css(drawer, "border-top-width")).toBe("1px")
    expect(await css(drawer, "border-top-color")).toBe(canvasText)
    expect(await css(drawer.locator("[data-slot=drawer-swipe-handle]"), "background-color", "::after")).toBe(canvasText)
  })

  test("shows the focus outline on a control reached with Tab", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openFixture(page)
    await page.getByRole("button", { name: "Rename", exact: true }).focus()
    await page.keyboard.press("Enter")
    const drawer = page.getByRole("dialog", { name: "Rename project" })
    await settled(drawer)
    await page.keyboard.press("Tab")
    await page.keyboard.press("Tab")
    const save = drawer.getByRole("button", { name: "Save" })
    await expect(save).toBeFocused()
    expect(await css(save, "outline-style")).toBe("solid")
    expect(await css(save, "outline-width")).toBe("2px")
  })

  test("at 320px nothing scrolls sideways, closed or with a drawer open on any edge", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openFixture(page)
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth)
    expect(await fits()).toBeLessThanOrEqual(320)
    for (const side of ["Bottom", "Top", "Left", "Right"]) {
      const drawer = await openDrawer(page, side, `${side} drawer`)
      expect(await fits(), side).toBeLessThanOrEqual(320)
      const area = await box(drawer)
      expect(area.x, side).toBeGreaterThanOrEqual(0)
      expect(Math.round(area.x + area.width), side).toBeLessThanOrEqual(320)
      await drawer.getByRole("button", { name: "Close" }).click()
      await expect(drawer).toBeHidden()
    }
  })
})

// A finger, through Chromium's own touch input: Playwright has no swipe, and the
// drawer answers touch alone (a mouse drag selects text, it does not move the drawer).
test.describe("Drawer, swiped", () => {
  test.use({ hasTouch: true })
  test.skip(({ browserName }) => browserName !== "chromium", "touch input is sent through Chromium's protocol")

  /** Drags a finger from one point to another in steps, `ms` apart, and lifts it. */
  async function swipe(page: Page, from: { x: number; y: number }, to: { x: number; y: number }, { steps = 10, ms = 16, lift = true } = {}) {
    const session = await page.context().newCDPSession(page)
    const send = (type: "touchStart" | "touchMove" | "touchEnd", point?: { x: number; y: number }) =>
      session.send("Input.dispatchTouchEvent", { type, touchPoints: point ? [point] : [] })
    await send("touchStart", from)
    for (let step = 1; step <= steps; step++) {
      await send("touchMove", { x: from.x + ((to.x - from.x) * step) / steps, y: from.y + ((to.y - from.y) * step) / steps })
      if (ms) await page.waitForTimeout(ms)
    }
    if (lift) await send("touchEnd")
    return () => send("touchEnd")
  }

  test("follows the finger down and leaves when it lets go past half way, focus back on the trigger", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 720 })
    await openFixture(page)
    const drawer = await rename(page)
    const area = await box(drawer)
    const start = { x: 195, y: area.y + 24 }
    const lift = await swipe(page, start, { x: 195, y: start.y + 150 }, { lift: false })
    await expect(drawer).toHaveAttribute("data-swiping", "")
    // It has moved with the finger, and the backdrop has begun to clear.
    expect(Math.round((await box(drawer)).y - area.y)).toBeGreaterThanOrEqual(100)
    expect(parseFloat(await css(page.locator("[data-slot=drawer-overlay]"), "opacity"))).toBeLessThan(1)
    await lift()
    await expect(drawer).toBeHidden()
    await expect(page.getByRole("button", { name: "Rename", exact: true })).toBeFocused()
  })

  test("comes back when a slow, short pull lets go", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 720 })
    await openFixture(page)
    const drawer = await rename(page)
    const area = await box(drawer)
    const start = { x: 195, y: area.y + 24 }
    await swipe(page, start, { x: 195, y: start.y + 30 }, { steps: 10, ms: 40 })
    await settled(drawer)
    expect(Math.round((await box(drawer)).y)).toBe(Math.round(area.y))
    await expect(drawer).toBeVisible()
  })

  test("leaves on a quick flick, though the finger moved only a little", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 720 })
    await openFixture(page)
    const drawer = await rename(page)
    const area = await box(drawer)
    const start = { x: 195, y: area.y + 24 }
    // Under half the drawer's height, so the distance alone would bring it back
    // (the test above); no wait between the moves, so the speed is what closes it.
    expect(area.height).toBeGreaterThan(200)
    await swipe(page, start, { x: 195, y: start.y + 100 }, { steps: 3, ms: 0 })
    await expect(drawer).toBeHidden()
  })

  test("never follows a pull the wrong way: up on a bottom sheet moves it almost nowhere", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 720 })
    await openFixture(page)
    const drawer = await rename(page)
    const area = await box(drawer)
    const start = { x: 195, y: area.y + 24 }
    const lift = await swipe(page, start, { x: 195, y: start.y - 120 }, { lift: false })
    expect(area.y - (await box(drawer)).y).toBeLessThan(40)
    await lift()
    await settled(drawer)
    await expect(drawer).toBeVisible()
    expect(Math.round((await box(drawer)).y)).toBe(Math.round(area.y))
  })

  test("leaves through its own edge: a side drawer with a swipe to that side, a top one upward", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 720 })
    await openFixture(page)
    const moves = [
      ["Right", { x: 240, y: 0 }],
      ["Left", { x: -240, y: 0 }],
      ["Top", { x: 0, y: -140 }],
    ] as const
    for (const [side, by] of moves) {
      const drawer = await openDrawer(page, side, `${side} drawer`)
      const area = await box(drawer)
      const start = { x: area.x + area.width / 2, y: area.y + area.height / 2 }
      await swipe(page, start, { x: start.x + by.x, y: start.y + by.y })
      await expect(drawer, side).toBeHidden()
    }
  })

  test("goes from its first snap point to its full height with a pull up, and back down with a pull down", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 720 })
    await openFixture(page)
    const drawer = await openDrawer(page, "Show the route", "Route to the office")
    expect(Math.round((await box(drawer)).y)).toBe(720 - 192)
    await swipe(page, { x: 195, y: 720 - 180 }, { x: 195, y: 200 }, { steps: 12 })
    await expect(drawer.getByRole("button", { name: "Show less" })).toBeVisible()
    await settled(drawer)
    expect(Math.round((await box(drawer)).y)).toBe(96)
    // Slowly: a fast pull down from the top closes the drawer instead (the test below).
    await swipe(page, { x: 195, y: 108 }, { x: 195, y: 420 }, { steps: 30, ms: 40 })
    await expect(drawer.getByRole("button", { name: "Show every step" })).toBeVisible()
    await settled(drawer)
    expect(Math.round((await box(drawer)).y)).toBe(720 - 192)
  })

  test("closes from its full height on a fast pull down, past every snap point", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 720 })
    await openFixture(page)
    const drawer = await openDrawer(page, "Show the route", "Route to the office")
    await drawer.getByRole("button", { name: "Show every step" }).tap()
    await expect(drawer.getByRole("button", { name: "Show less" })).toBeVisible()
    await settled(drawer)
    await swipe(page, { x: 195, y: 108 }, { x: 195, y: 500 }, { steps: 6, ms: 0 })
    await expect(drawer).toBeHidden()
  })

  test("takes only the front drawer away when two are stacked", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 720 })
    await openFixture(page)
    const back = await openDrawer(page, "Edit profile", "Edit profile")
    await back.getByRole("button", { name: "Delete account" }).tap()
    const front = page.getByRole("dialog", { name: "Delete your account?" })
    await settled(front)
    const area = await box(front)
    await swipe(page, { x: 195, y: area.y + 24 }, { x: 195, y: area.y + 200 })
    await expect(front).toBeHidden()
    await expect(back).toBeVisible()
  })

  test("scrolls its long content under the finger instead of leaving, until the content is at its top", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 500 })
    await openFixture(page)
    const drawer = await openDrawer(page, "What is new", "What is new")
    const changes = drawer.getByRole("region", { name: "Changes" })
    const list = await box(changes)
    const middle = { x: 195, y: list.y + list.height / 2 }
    await swipe(page, middle, { x: 195, y: middle.y - 120 })
    await expect.poll(() => changes.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
    await expect(drawer).toBeVisible()
  })
})
