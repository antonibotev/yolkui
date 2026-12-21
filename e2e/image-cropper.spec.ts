import { expect, test, type Locator, type Page } from "@playwright/test"
import { css } from "./helpers"

// Image Cropper in a real browser, where there is a real picture: the selection drawn
// over it, real drags of the selection and of a handle, the edges, a kept ratio, the
// keyboard, the file cropImage makes, a disabled cropper, RTL, forced colors and
// 320px. jsdom loads no picture, so tests/image-cropper.test.tsx works on a mocked one.

const sink = "/fixtures/image-cropper/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const cropper = (page: Page, name: string) => variant(page, name).locator("[data-slot=image-cropper]").first()
const selection = (root: Locator) => root.getByRole("slider")
/** The crop a reader hears: width, height, x and y in the image's own pixels. */
async function crop(root: Locator) {
  const text = (await selection(root).getAttribute("aria-valuetext"))!
  const [width, height, x, y] = text.match(/\d+/g)!.map(Number)
  return { width, height, x, y }
}

async function openIn(page: Page) {
  await page.goto(sink)
  // The selection is drawn once the picture has loaded.
  await expect(selection(cropper(page, "demo"))).toBeVisible()
  await expect(cropper(page, "demo")).not.toHaveAttribute("aria-busy", "true")
}

test.describe("Image Cropper", () => {
  test.beforeEach(async ({ page, isMobile }) => {
    if (!isMobile) await page.setViewportSize({ width: 1280, height: 900 })
  })

  test("draws the selection over the picture where the crop is, in the picture's own pixels", async ({ page }) => {
    await openIn(page)
    const root = cropper(page, "demo")
    const image = await box(root.locator("[data-slot=image-cropper-image]"))
    expect(image.width / image.height).toBeCloseTo(800 / 500, 2)
    const value = await crop(root)
    expect(value).toEqual({ width: 480, height: 300, x: 160, y: 100 })
    const drawn = await box(selection(root))
    const scale = image.width / 800
    expect(drawn.x - image.x).toBeCloseTo(value.x * scale, 0)
    expect(drawn.y - image.y).toBeCloseTo(value.y * scale, 0)
    expect(drawn.width).toBeCloseTo(value.width * scale, 0)
    expect(drawn.height).toBeCloseTo(value.height * scale, 0)
    expect(await css(root.locator("[data-slot=image-cropper-viewport]"), "border-top-left-radius")).toBe("8px")
  })

  test("moves the crop with a drag on the selection and stops it at the picture's edge", async ({ page }) => {
    await openIn(page)
    const root = cropper(page, "demo")
    await root.scrollIntoViewIfNeeded()
    const drawn = await box(selection(root))
    const from = { x: drawn.x + drawn.width / 2, y: drawn.y + drawn.height / 2 }
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(from.x + 40, from.y + 20, { steps: 4 })
    await page.mouse.up()
    const moved = await crop(root)
    expect(moved.x).toBeGreaterThan(160)
    expect(moved.y).toBeGreaterThan(100)
    expect([moved.width, moved.height]).toEqual([480, 300])
    await expect(selection(root)).toBeFocused()
    const again = await box(selection(root))
    await page.mouse.move(again.x + again.width / 2, again.y + again.height / 2)
    await page.mouse.down()
    // Past the picture's corner, still inside the window.
    await page.mouse.move(again.x + again.width / 2 + 300, again.y + again.height / 2 + 250, { steps: 6 })
    await page.mouse.up()
    expect(await crop(root)).toEqual({ width: 480, height: 300, x: 320, y: 200 })
  })

  test("resizes from a corner handle, keeping the opposite corner where it was", async ({ page }) => {
    await openIn(page)
    const root = cropper(page, "demo")
    await root.scrollIntoViewIfNeeded()
    const handle = await box(root.locator('[data-slot=image-cropper-handle][data-position="se"]'))
    const from = { x: handle.x + handle.width / 2, y: handle.y + handle.height / 2 }
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(from.x - 50, from.y - 40, { steps: 4 })
    await page.mouse.up()
    const resized = await crop(root)
    expect([resized.x, resized.y]).toEqual([160, 100])
    expect(resized.width).toBeLessThan(480)
    expect(resized.height).toBeLessThan(300)
  })

  test("draws each handle as a 12px square in a 24px place to grab, hidden from a screen reader", async ({ page }) => {
    await openIn(page)
    const root = cropper(page, "demo")
    const handles = root.locator("[data-slot=image-cropper-handle]")
    await expect(handles).toHaveCount(4)
    for (const handle of await handles.all()) {
      expect((await box(handle)).width).toBe(24)
      await expect(handle).toHaveAttribute("aria-hidden", "true")
      expect(await handle.evaluate((el) => getComputedStyle(el, "::after").width)).toBe("12px")
    }
    expect(await root.locator("[data-slot=image-cropper-handle][tabindex='0']").count()).toBe(0)
  })

  test("is one Tab stop that the arrow keys move by a hundredth of the picture, and Alt resizes", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const root = cropper(page, "demo")
    await selection(root).focus()
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("ArrowDown")
    expect(await crop(root)).toEqual({ width: 480, height: 300, x: 168, y: 108 })
    expect(await css(selection(root), "outline-style")).toBe("solid")
    await page.keyboard.press("Shift+ArrowLeft")
    expect((await crop(root)).x).toBe(88)
    await page.keyboard.press("Alt+ArrowLeft")
    expect((await crop(root)).width).toBe(472)
    await page.keyboard.press("Tab")
    expect(await root.evaluate((el) => el.contains(document.activeElement))).toBe(false)
  })

  test("keeps the shape while a handle moves when it has a ratio, and refits when the ratio changes", { tag: "@enhancement" }, async ({ page }) => {
    await openIn(page)
    const section = variant(page, "aspect ratio")
    const root = section.locator("[data-slot=image-cropper]")
    await root.scrollIntoViewIfNeeded()
    const first = await crop(root)
    const ratio = first.width / first.height
    const handle = await box(root.locator('[data-slot=image-cropper-handle][data-position="se"]'))
    await page.mouse.move(handle.x + 12, handle.y + 12)
    await page.mouse.down()
    await page.mouse.move(handle.x - 30, handle.y - 10, { steps: 4 })
    await page.mouse.up()
    const after = await crop(root)
    expect(after.width).toBeLessThan(first.width)
    expect(after.width / after.height).toBeCloseTo(ratio, 1)
    const other = section.getByRole("radio", { checked: false }).last()
    await other.click()
    await expect.poll(async () => { const now = await crop(root); return Math.abs(now.width / now.height - ratio) > 0.05 }).toBe(true)
  })

  test("cuts the crop out of the picture and shows the file it made", async ({ page }) => {
    await openIn(page)
    const section = variant(page, "result")
    await section.scrollIntoViewIfNeeded()
    await expect(section.getByRole("slider")).toBeVisible()
    await section.getByRole("button").first().click()
    const result = section.getByRole("img", { name: "The cropped part of the photo" })
    await expect(result).toBeVisible()
    await expect(result).toHaveAttribute("src", /^blob:/)
    await expect.poll(() => result.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    expect(await result.evaluate((el) => (el as HTMLImageElement).naturalWidth / (el as HTMLImageElement).naturalHeight)).toBeCloseTo(1, 1)
  })

  test("keeps a disabled cropper's selection focusable and never moves it", async ({ page }) => {
    await openIn(page)
    const root = cropper(page, "disabled")
    await root.scrollIntoViewIfNeeded()
    await expect(selection(root)).toBeVisible()
    await expect(selection(root)).toHaveAttribute("aria-disabled", "true")
    const before = await crop(root)
    const drawn = await box(selection(root))
    await page.mouse.move(drawn.x + drawn.width / 2, drawn.y + drawn.height / 2)
    await page.mouse.down()
    await page.mouse.move(drawn.x + drawn.width / 2 + 40, drawn.y + drawn.height / 2, { steps: 3 })
    await page.mouse.up()
    expect(await crop(root)).toEqual(before)
    await selection(root).focus()
    await expect(selection(root)).toBeFocused()
  })

  test("keeps the picture left to right on a right-to-left page", async ({ page }) => {
    await openIn(page)
    const root = cropper(page, "rtl")
    await expect(selection(root)).toBeVisible()
    expect(await css(root.locator("[data-slot=image-cropper-viewport]"), "direction")).toBe("ltr")
  })

  test("gives each handle an edge under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const handle = cropper(page, "demo").locator("[data-slot=image-cropper-handle]").first()
    expect(await handle.evaluate((el) => getComputedStyle(el, "::after").borderTopWidth)).toBe("1px")
  })
})

test("at 320px nothing scrolls sideways and the picture fits the screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto(sink)
  await expect(page.locator('section[data-variant="demo"]').getByRole("slider")).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  const image = (await page.locator('section[data-variant="demo"] [data-slot=image-cropper-image]').boundingBox())!
  expect(Math.round(image.x + image.width)).toBeLessThanOrEqual(320)
})
