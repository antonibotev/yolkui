import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Card in a real browser, what jsdom cannot do or measure: the 16 that pads every part
// and spaces them, the edge and corners, the title sizes, an image edge to edge in the
// corners, the footer's place at the end and at the bottom of a stretched card, nothing
// running past the clip, the avatar cutout, forced colors and 320px. The rest of its
// list is in tests/card.test.tsx.

const sink = "/fixtures/card/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const cardIn = (scope: Locator) => scope.locator("[data-slot=card]").first()

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Card", () => {
  test("every part sits 16 from the edge and 16 from the next, at both sizes; corners 12, a hairline edge, no shadow", async ({ page }) => {
    await openSink(page)
    for (const name of ["footer", "small"]) {
      const card = cardIn(variant(page, name))
      const c = await box(card)
      const title = await box(card.locator("[data-slot=card-title]"))
      expect(Math.round(title.y - c.y), `${name} top`).toBe(16)
      expect(Math.round(title.x - c.x), `${name} start`).toBe(16)
      const description = await box(card.locator("[data-slot=card-description]"))
      const after = await box(card.locator("[data-slot=card-footer] button, [data-slot=card-content] > *").first())
      expect(Math.round(after.y - (description.y + description.height)), `${name} gap`).toBe(16)
      const last = await box(card.locator("[data-slot=card-footer] button, [data-slot=card-content] > *").last())
      expect(Math.round(c.y + c.height - (last.y + last.height)), `${name} bottom`).toBe(16)
    }
    const card = cardIn(variant(page, "footer"))
    expect(await css(card, "border-top-left-radius")).toBe("12px")
    expect(await css(card, "box-shadow")).toContain(await resolveColor(page, "var(--hairline)"))
  })

  test("the title is 16 at default and 14 at sm", async ({ page }) => {
    await openSink(page)
    expect(await css(cardIn(variant(page, "demo")).locator("[data-slot=card-title]"), "font-size")).toBe("16px")
    expect(await css(cardIn(variant(page, "small")).locator("[data-slot=card-title]"), "font-size")).toBe("14px")
  })

  test("an image first runs to the card's edges and takes its corners; at the end, the same at the bottom", async ({ page }) => {
    await openSink(page)
    for (const [name, end] of [["image", false], ["image at the end", true]] as const) {
      const card = cardIn(variant(page, name))
      const c = await box(card)
      const img = await box(card.locator("img"))
      expect(img.x).toBe(c.x)
      expect(img.width).toBe(c.width)
      if (end) expect(Math.round(img.y + img.height)).toBe(Math.round(c.y + c.height))
      else expect(img.y).toBe(c.y)
    }
    expect(await css(cardIn(variant(page, "image")), "overflow")).toBe("clip")
  })

  test("footer buttons sit at the end, the primary last", async ({ page }) => {
    await openSink(page)
    const card = cardIn(variant(page, "footer"))
    const c = await box(card)
    const archive = await box(card.getByRole("button", { name: "Archive" }))
    const cancel = await box(card.getByRole("button", { name: "Cancel" }))
    expect(Math.round(c.x + c.width - (archive.x + archive.width))).toBe(16)
    expect(cancel.x).toBeLessThan(archive.x)
  })

  test("in a row the shorter card's footer lines up with the taller one's", async ({ page }) => {
    await openSink(page)
    const short = await box(variant(page, "row").getByRole("button", { name: "Open short" }))
    const tall = await box(variant(page, "row").getByRole("button", { name: "Open tall" }))
    expect(short.y).toBe(tall.y)
  })

  test("in a narrow card a long address breaks and a third button wraps, nothing past the edge", async ({ page }) => {
    await openSink(page)
    const card = cardIn(variant(page, "narrow"))
    const c = await box(card)
    for (const el of await card.locator("[data-slot=card-title], button").all()) {
      const b = await box(el)
      expect(b.x + b.width).toBeLessThanOrEqual(c.x + c.width)
    }
    const save = await box(card.getByRole("button", { name: "Save" }))
    const cancel = await box(card.getByRole("button", { name: "Cancel" }))
    expect(save.y).toBeGreaterThan(cancel.y)
  })

  test("an avatar inside is cut out in the card's colour, in dark too", async ({ page }) => {
    await openSink(page, "dark")
    const card = cardIn(variant(page, "demo"))
    expect(await card.evaluate((el) => getComputedStyle(el).getPropertyValue("--avatar-cutout").trim())).not.toBe("")
    const cutout = await card.evaluate((el) => {
      const probe = document.createElement("div")
      probe.style.color = "var(--avatar-cutout)"
      el.append(probe)
      const out = getComputedStyle(probe).color
      probe.remove()
      return out
    })
    expect(cutout).toBe(await resolveColor(page, "var(--card)"))
  })

  test("in forced colors every card keeps a CanvasText border", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const text = await resolveColor(page, "CanvasText")
    for (const card of await page.locator("[data-slot=card]").all()) expect(await css(card, "border-top-color")).toBe(text)
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
