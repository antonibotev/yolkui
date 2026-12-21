import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Resizable in a real browser, where it has a real box: the line and its grip, a drag
// with the mouse, the arrow keys, Home, End, Enter and F6, the value a reader gets,
// a disabled line, stacked panels, RTL, forced colors and 320px. jsdom has no layout,
// so tests/resizable.test.tsx works on a mocked box.

const sink = "/fixtures/resizable/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const handle = (page: Page, name: string, label: string) => variant(page, name).getByRole("separator", { name: label })
const value = async (line: Locator) => Number(await line.getAttribute("aria-valuenow"))

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
  await expect(page.getByRole("separator").first()).toHaveAttribute("aria-valuenow", /\d/)
}

test.describe("Resizable", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
  })

  test("fills its box, with a 1px line in the border colour between the panels at the first one's share", async ({ page }) => {
    await openIn(page)
    const section = variant(page, "demo")
    const group = section.locator("[data-slot=resizable-panel-group]").first()
    const frame = await group.evaluate((el) => {
      const parent = el.parentElement!.getBoundingClientRect()
      const own = el.getBoundingClientRect()
      return { parent: [parent.width, parent.height], own: [own.width, own.height] }
    })
    expect(Math.abs(frame.own[0] - frame.parent[0])).toBeLessThanOrEqual(2)
    expect(Math.abs(frame.own[1] - frame.parent[1])).toBeLessThanOrEqual(2)
    const line = handle(page, "demo", "Resize folders")
    const lineBox = await box(line)
    expect(lineBox.width).toBe(1)
    expect(await css(line, "background-color")).toBe(await resolveColor(page, "var(--border)"))
    expect(await value(line)).toBe(30)
    const groupBox = await box(group)
    expect((lineBox.x - groupBox.x) / groupBox.width).toBeCloseTo(0.3, 1)
  })

  test("draws a 4 by 24 grip in the middle of the line with withHandle", async ({ page }) => {
    await openIn(page)
    const line = variant(page, "handle").getByRole("separator").first()
    const grip = line.locator("[data-slot=resizable-handle-grip]")
    const gripBox = await box(grip)
    expect([gripBox.width, gripBox.height]).toEqual([4, 24])
    const lineBox = await box(line)
    expect(Math.abs(gripBox.x + gripBox.width / 2 - (lineBox.x + lineBox.width / 2))).toBeLessThanOrEqual(1)
    expect(Math.abs(gripBox.y + gripBox.height / 2 - (lineBox.y + lineBox.height / 2))).toBeLessThanOrEqual(1)
  })

  test("follows the mouse when the line is dragged, and stops at the panel's smallest size", async ({ page, isMobile }) => {
    test.skip(isMobile, "a mouse drag")
    await openIn(page)
    const line = handle(page, "demo", "Resize folders")
    await line.scrollIntoViewIfNeeded()
    const start = await box(line)
    const y = start.y + start.height / 2
    await page.mouse.move(start.x, y)
    await page.mouse.down()
    await page.mouse.move(start.x + 80, y, { steps: 5 })
    await page.mouse.up()
    expect(Math.abs((await box(line)).x - (start.x + 80))).toBeLessThanOrEqual(2)
    expect(await value(line)).toBeGreaterThan(30)
    const moved = await box(line)
    await page.mouse.move(moved.x, y)
    await page.mouse.down()
    await page.mouse.move(moved.x - 600, y, { steps: 8 })
    await page.mouse.up()
    expect(await value(line)).toBe(20)
  })

  test("moves in steps of 5 with the arrow keys, to the smallest size on Home and the largest on End", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const line = handle(page, "demo", "Resize folders")
    await line.focus()
    await page.keyboard.press("ArrowRight")
    await expect.poll(() => value(line)).toBe(35)
    await page.keyboard.press("ArrowLeft")
    await page.keyboard.press("ArrowLeft")
    await expect.poll(() => value(line)).toBe(25)
    await page.keyboard.press("Home")
    await expect.poll(() => value(line)).toBe(20)
    await page.keyboard.press("End")
    await expect.poll(() => value(line)).toBeGreaterThanOrEqual(75)
    expect(await value(line)).toBe(Number(await line.getAttribute("aria-valuemax")))
  })

  test("moves a stacked line up and down with the arrow keys", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const line = handle(page, "vertical", "Resize editor")
    await expect(line).toHaveAttribute("aria-orientation", "horizontal")
    expect((await box(line)).height).toBe(1)
    const before = await value(line)
    await line.focus()
    await page.keyboard.press("ArrowDown")
    await expect.poll(() => value(line)).toBe(before + 5)
    await page.keyboard.press("ArrowUp")
    await expect.poll(() => value(line)).toBe(before)
  })

  test("shuts a collapsible panel to its 48px rail on Enter and opens it again", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const section = variant(page, "collapsible")
    const line = section.getByRole("separator", { name: "Resize sidebar" })
    const panel = section.locator("[data-slot=resizable-panel]").first()
    const open = (await box(panel)).width
    await line.focus()
    await page.keyboard.press("Enter")
    await expect.poll(async () => Math.round((await box(panel)).width)).toBe(48)
    await page.keyboard.press("Enter")
    await expect.poll(async () => Math.round((await box(panel)).width)).toBe(Math.round(open))
  })

  test("moves focus to the next line with F6, round from the last to the first", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    // F6 goes round the lines of one group.
    const first = handle(page, "three panels", "Resize one")
    const second = handle(page, "three panels", "Resize two")
    await first.focus()
    await page.keyboard.press("F6")
    await expect(second).toBeFocused()
    await page.keyboard.press("F6")
    await expect(first).toBeFocused()
  })

  test("points each line at the panel before it with aria-controls", async ({ page }) => {
    await openIn(page)
    const section = variant(page, "vertical")
    const line = section.getByRole("separator", { name: "Resize editor" })
    const id = await line.getAttribute("aria-controls")
    expect(id).toBeTruthy()
    const panel = section.locator(`[id="${id}"]`)
    await expect(panel).toHaveAttribute("data-slot", "resizable-panel")
    await expect(panel).toContainText("Editor")
    expect(await value(line)).toBeGreaterThanOrEqual(Number(await line.getAttribute("aria-valuemin")))
  })

  test("darkens the line under the pointer and shows its focus outline", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on a phone")
    await openIn(page)
    const line = handle(page, "demo", "Resize folders")
    await line.hover()
    await expect.poll(() => css(line, "background-color")).toBe(await resolveColor(page, "var(--input)"))
    await page.mouse.move(2, 2)
    await line.focus()
    await page.keyboard.press("ArrowRight")
    expect(await css(line, "outline-style")).toBe("solid")
    expect(await css(line, "outline-width")).toBe("2px")
  })

  test("keeps a disabled line in the Tab order with its reason, and never moves it", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "a keyboard and a mouse")
    await openIn(page)
    const line = handle(page, "disabled", "Resize sidebar")
    await expect(line).toHaveAttribute("aria-disabled", "true")
    await expect(line).toHaveAttribute("tabindex", "0")
    const before = await value(line)
    // Reached with the keyboard, as its tooltip needs.
    await line.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(line).toBeFocused()
    await expect(page.locator("[data-slot=tooltip-content]")).toHaveText("Locked while the layout is shared")
    await expect(line).toHaveAccessibleDescription("Locked while the layout is shared")
    await page.keyboard.press("ArrowRight")
    const area = await box(line)
    await page.mouse.move(area.x, area.y + area.height / 2)
    await page.mouse.down()
    await page.mouse.move(area.x + 60, area.y + area.height / 2, { steps: 4 })
    await page.mouse.up()
    expect(await value(line)).toBe(before)
    expect(await css(line.locator("[data-slot=resizable-handle-grip]"), "opacity")).toBe("0.6")
  })

  test("in RTL puts the first panel at the right, and Arrow Left still moves the line left", async ({ page, isMobile }) => {
    await openIn(page)
    const section = variant(page, "rtl")
    const panels = section.locator("[data-slot=resizable-panel]")
    expect((await box(panels.nth(0))).x).toBeGreaterThan((await box(panels.nth(1))).x)
    if (isMobile) return
    const line = section.getByRole("separator").first()
    const before = (await box(line)).x
    await line.focus()
    await page.keyboard.press("ArrowLeft")
    await expect.poll(async () => (await box(line)).x).toBeLessThan(before)
  })

  test("draws the line in CanvasText under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    expect(await css(handle(page, "demo", "Resize folders"), "background-color")).toBe(await resolveColor(page, "CanvasText"))
  })
})

test("at 320px nothing scrolls sideways and every line is on the screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto(sink)
  await expect(page.getByRole("separator").first()).toHaveAttribute("aria-valuenow", /\d/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  for (const line of await page.getByRole("separator").all()) {
    const area = await line.boundingBox()
    expect(area!.x).toBeGreaterThanOrEqual(0)
    expect(area!.x + area!.width).toBeLessThanOrEqual(320)
  }
})
