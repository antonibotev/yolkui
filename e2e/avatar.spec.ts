import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Avatar in a real browser, what jsdom cannot do or measure: sizes and corners, a photo
// that loads, fails or takes its time, the 600ms wait that applies only to a loading
// photo, the group's overlap and cutout ring, where the badge sits (RTL too), forced
// colors and 320px. The rest of its list is in tests/avatar.test.tsx.

const sink = "/fixtures/avatar/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Avatar", () => {
  test("sizes are 24 · 32 · 40 · 48 · 64, round, and square ones take a rounded corner", async ({ page }) => {
    await openSink(page)
    const rows = await variant(page, "sizes").locator("[data-slot=avatar]").all()
    const sizes = new Set<number>()
    for (const avatar of rows) {
      const b = await box(avatar)
      expect(b.width).toBe(b.height)
      sizes.add(b.width)
    }
    expect([...sizes]).toEqual([24, 32, 40, 48, 64])
    const square = variant(page, "sizes").locator("[data-slot=avatar][data-shape=square]").first()
    const round = variant(page, "sizes").locator("[data-slot=avatar]:not([data-shape=square])").first()
    expect(await css(round, "border-top-left-radius")).not.toBe(await css(square, "border-top-left-radius"))
  })

  test("a photo that loads covers the initials; one that fails shows them", async ({ page }) => {
    await openSink(page)
    const loading = variant(page, "loading")
    const broken = loading.getByRole("img", { name: "Broken Photo" })
    await expect(broken.locator("[data-slot=avatar-fallback]")).toBeVisible()
    await expect(broken.locator("[data-slot=avatar-fallback]")).toHaveText("BP")
    const ada = variant(page, "sizes").getByRole("img", { name: "Ada Lovelace" }).first()
    await expect.poll(() => ada.locator("img").evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
    await expect(ada.locator("img")).toBeVisible()
  })

  test("initials show at once; while a photo loads they wait 600ms, then show until the photo comes", async ({ page }) => {
    let release: () => void = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route("**/avatars/slow.svg", async (route) => {
      await held
      await route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="teal"/></svg>' })
    })
    // Each frame from the first paint, when the slow photo's initials were first seen and
    // when they turned visible: a check after the page loads could come later than 600ms
    // on a slow machine.
    await page.addInitScript(() => {
      const w = window as unknown as { slowFallback?: { first?: number; hidden?: boolean; shown?: number } }
      const seen: { first?: number; hidden?: boolean; shown?: number } = (w.slowFallback = {})
      const frame = (t: number) => {
        const fallback = document.querySelector('img[src="/avatars/slow.svg"] ~ [data-slot=avatar-fallback]')
        // Once the stylesheet applies: Firefox can run a frame before it has loaded.
        if (fallback && getComputedStyle(fallback).position === "absolute") {
          const visible = getComputedStyle(fallback).visibility === "visible"
          if (seen.first === undefined) Object.assign(seen, { first: t, hidden: !visible })
          if (visible && seen.shown === undefined) seen.shown = t
        }
        if (seen.shown === undefined) requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    })
    await openSink(page)
    const loading = variant(page, "loading")
    const initialsOnly = loading.getByRole("img", { name: "Initials Only" }).locator("[data-slot=avatar-fallback]")
    const slow = loading.getByRole("img", { name: "Slow Photo" })
    await expect(initialsOnly).toBeVisible()
    const seen = () => page.evaluate(() => (window as unknown as { slowFallback: { first?: number; hidden?: boolean; shown?: number } }).slowFallback)
    await expect.poll(async () => (await seen()).shown !== undefined, { timeout: 3000 }).toBe(true)
    const { first, hidden, shown } = await seen()
    expect(hidden, "hidden at first").toBe(true)
    // 600ms, less a few frames: the wait can start before the first frame is seen
    // (552 in WebKit). Without it the initials would show in the first frame.
    expect(shown! - first!).toBeGreaterThanOrEqual(500)
    expect(await css(slow.locator("[data-slot=avatar-fallback]"), "visibility")).toBe("visible")
    // A lazy photo loads as it nears the screen: Chromium fetches it well ahead,
    // Firefox and Safari only once it is close, so the test scrolls to it.
    await slow.scrollIntoViewIfNeeded()
    release()
    await expect(slow.locator("img")).toBeVisible()
  })

  test("a group overlaps by 2 · 6 · 8 and cuts each avatar out with a ring in the page's colour", async ({ page }) => {
    await openSink(page)
    const overlaps = []
    for (const size of ["sm", "default", "lg"]) {
      const avatars = await variant(page, "group").getByRole("group", { name: `Shared with 7 people (${size})` }).locator("[data-slot=avatar]").all()
      const [a, b] = [await box(avatars[0]), await box(avatars[1])]
      overlaps.push(Math.round(a.x + a.width - b.x))
    }
    expect(overlaps).toEqual([2, 6, 8])
    const ring = await css(variant(page, "group").locator("[data-slot=avatar]").first(), "box-shadow")
    expect(ring).toContain(await resolveColor(page, "var(--background)"))
  })

  test("on a card the cutout ring takes the card's colour", async ({ page }) => {
    await openSink(page, "dark")
    const badge = variant(page, "list").locator("[data-slot=avatar-badge]").first()
    expect(await css(badge, "box-shadow")).toContain(await resolveColor(page, "var(--card)"))
  })

  test("the status dot sits at the bottom end corner, a notification at the top, and RTL moves it to the left", async ({ page }) => {
    await openSink(page)
    const status = variant(page, "status").locator("[data-slot=avatar]").first()
    const s = await box(status)
    const dot = await box(status.locator("[data-slot=avatar-badge]"))
    expect(dot.x + dot.width).toBeGreaterThan(s.x + s.width / 2)
    expect(dot.y + dot.height).toBeGreaterThan(s.y + s.height / 2)
    const note = variant(page, "notification").locator("[data-slot=avatar]").first()
    const n = await box(note)
    expect((await box(note.locator("[data-slot=avatar-badge]"))).y).toBeLessThan(n.y + n.height / 2)
    const rtl = variant(page, "rtl").locator("[data-slot=avatar]")
    const r = await box(rtl)
    expect((await box(rtl.locator("[data-slot=avatar-badge]"))).x).toBeLessThan(r.x + r.width / 2)
  })

  test("in forced colors the initials and the count keep a CanvasText border, the dot is CanvasText", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const text = await resolveColor(page, "CanvasText")
    expect(await css(variant(page, "fallback").locator("[data-slot=avatar-fallback]").first(), "border-top-color")).toBe(text)
    expect(await css(variant(page, "group").locator("[data-slot=avatar-group-count]").first(), "border-top-color")).toBe(text)
    expect(await css(variant(page, "status").locator("[data-slot=avatar-badge]").first(), "background-color")).toBe(text)
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
