import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Progress in a real browser, what jsdom cannot do or measure: heights, the fill's
// width and colour against the track, the sliding piece and its direction in RTL,
// reduced motion, a running upload, forced colors and 320px. The rest of its list is in
// tests/progress.test.tsx.

const sink = "/fixtures/progress/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const fill = (bar: Locator) => bar.locator("[data-slot=progress-indicator]")
const track = (bar: Locator) => bar.locator("[data-slot=progress-track]")

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

/** WCAG relative luminance contrast of two rgb() colours. */
function contrast(a: string, b: string) {
  const lum = (c: string) => {
    const [r, g, bl] = c.match(/[\d.]+/g)!.slice(0, 3).map(Number).map((v) => {
      const s = v / 255
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

/** Any colour as rgb(), through a canvas, so oklch and lab compare. */
function toRgb(page: Page, color: string) {
  return page.evaluate((c) => {
    const ctx = document.createElement("canvas").getContext("2d")!
    ctx.fillStyle = c
    ctx.fillRect(0, 0, 1, 1)
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
    return `rgb(${r}, ${g}, ${b})`
  }, color)
}

test.describe("Progress", () => {
  test("with a label it is 32 high, the track 4 and 8 under the label; a bare bar is 4", async ({ page }) => {
    await openSink(page)
    const bar = variant(page, "demo").getByRole("progressbar")
    expect((await box(bar)).height).toBe(32)
    expect((await box(track(bar))).height).toBe(4)
    const label = await box(bar.locator("[data-slot=progress-label]"))
    expect(Math.round((await box(track(bar))).y - (label.y + label.height))).toBe(8)
    expect((await box(variant(page, "bar only").getByRole("progressbar"))).height).toBe(4)
  })

  test("the fill covers the value's share of the track", async ({ page }) => {
    await openSink(page)
    const bar = variant(page, "demo").getByRole("progressbar")
    await expect.poll(async () => Math.round(((await box(fill(bar))).width / (await box(track(bar))).width) * 100)).toBe(56)
  })

  for (const theme of ["light", "dark"] as const) {
    test(`every tone's fill keeps 3:1 against the track · ${theme}`, async ({ page }) => {
      await openSink(page, theme)
      for (const bar of await variant(page, "every tone").getByRole("progressbar").all()) {
        const name = (await bar.getAttribute("aria-labelledby")) ?? ""
        const ratio = contrast(await toRgb(page, await css(fill(bar), "background-color")), await toRgb(page, await css(track(bar), "background-color")))
        expect(ratio, name).toBeGreaterThanOrEqual(3)
      }
    })
  }

  test("a failed bar's label turns red; a full bar stays neutral unless the page says otherwise", async ({ page }) => {
    await openSink(page)
    const tones = variant(page, "tones")
    const failed = tones.getByRole("progressbar", { name: "Upload failed: connection lost" })
    expect(await css(failed.locator("[data-slot=progress-label]"), "color")).toBe(await resolveColor(page, "var(--destructive-subtle-foreground)"))
    const neutralFull = variant(page, "every tone").getByRole("progressbar", { name: "Tone neutral" })
    expect(await css(fill(neutralFull), "background-color")).not.toBe(await css(fill(tones.getByRole("progressbar", { name: "report.pdf uploaded" })), "background-color"))
  })

  test("the upload runs to 100 and turns green", async ({ page }) => {
    await openSink(page)
    const section = variant(page, "upload")
    await section.getByRole("button").click()
    const bar = section.getByRole("progressbar")
    await expect(bar).toHaveAttribute("aria-valuenow", "100", { timeout: 10_000 })
    await expect.poll(() => css(fill(bar), "background-color")).toBe(await resolveColor(page, "var(--success)").then((c) => c))
  })

  test("indeterminate: a third of the track slides from start to end, from the right in RTL", async ({ page }) => {
    await openSink(page)
    const positions = async (name: string) => {
      const bar = variant(page, name).getByRole("progressbar")
      const piece = fill(bar)
      const t = await box(track(bar))
      const samples: number[] = []
      for (let i = 0; i < 8; i++) {
        const b = await box(piece)
        samples.push((b.x + b.width / 2 - t.x) / t.width)
        await page.waitForTimeout(90)
      }
      expect(Math.round(((await box(piece)).width / t.width) * 3)).toBe(1)
      return samples
    }
    const ltr = await positions("indeterminate")
    const rtl = await positions("indeterminate rtl")
    const trend = (s: number[]) => s.slice(1).reduce((sum, v, i) => sum + Math.sign(v - s[i]), 0)
    expect(trend(ltr)).toBeGreaterThan(0)
    expect(trend(rtl)).toBeLessThan(0)
  })

  test("under reduced motion the fill jumps instead of sliding", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await openSink(page)
    expect(await css(fill(variant(page, "demo").getByRole("progressbar")), "transition-property")).toBe("none")
  })

  test("in forced colors the track keeps a CanvasText outline and the fill is CanvasText", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const bar = variant(page, "demo").getByRole("progressbar")
    const text = await resolveColor(page, "CanvasText")
    expect(await css(track(bar), "outline-color")).toBe(text)
    expect(await css(fill(bar), "background-color")).toBe(text)
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
