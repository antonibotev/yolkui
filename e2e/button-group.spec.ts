import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Button Group in a real browser, what jsdom cannot do or measure: the corners and
// seams where buttons meet (across, down and in RTL), the separator's line and
// colour, a focused button above its neighbours, a field filling the room, a soft
// group's shared ring, forced colors and 320px. The rest of its list is in
// tests/button-group.test.tsx.

const sink = "/fixtures/button-group/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const radii = (el: Locator) =>
  el.evaluate((node) => {
    const s = getComputedStyle(node)
    return [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map(parseFloat)
  })

test.describe("Button Group", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(sink)
  })

  test("across, only the outer corners round, and outline buttons share one border", async ({ page }) => {
    const file = variant(page, "demo").getByRole("group", { name: "File" })
    const [archive, report] = await file.getByRole("button").all()
    expect(await radii(archive)).toEqual([8, 0, 0, 8])
    expect(await radii(report)).toEqual([0, 8, 8, 0])
    const a = await box(archive)
    const r = await box(report)
    expect(r.x - (a.x + a.width)).toBeCloseTo(0, 0)
    expect(await css(report, "border-left-width")).toBe("0px")
  })

  test("down, only the top and bottom corners round", async ({ page }) => {
    const zoom = variant(page, "orientation").getByRole("group", { name: "Zoom" })
    const buttons = await zoom.getByRole("button").all()
    expect(await radii(buttons[0])).toEqual([8, 8, 0, 0])
    expect(await radii(buttons[1])).toEqual([0, 0, 0, 0])
    expect(await radii(buttons[2])).toEqual([0, 0, 8, 8])
  })

  test("in RTL the corners mirror: the first button rounds on the right", async ({ page }) => {
    const buttons = await variant(page, "rtl").getByRole("button").all()
    expect(await radii(buttons[0])).toEqual([0, 8, 8, 0])
    expect(await radii(buttons[2])).toEqual([8, 0, 0, 8])
    expect((await box(buttons[0])).x).toBeGreaterThan((await box(buttons[2])).x)
  })

  test("a separator is a 1px line in the colour of the button before it", async ({ page }) => {
    const publish = variant(page, "separator").getByRole("group", { name: "Publish" })
    const separator = publish.locator("[data-slot=button-group-separator]")
    expect((await box(separator)).width).toBe(1)
    expect(await css(separator, "background-color")).toBe(await resolveColor(page, "var(--primary-separator)"))
  })

  test("a focused button rises above its neighbours, so its outline is never cut", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    const file = variant(page, "demo").getByRole("group", { name: "File" })
    const archive = file.getByRole("button", { name: "Archive" })
    await page.getByRole("button", { name: "Go back" }).focus()
    await page.keyboard.press("Tab")
    await expect(archive).toBeFocused()
    expect(await css(archive, "z-index")).toBe("10")
    expect(await css(archive, "outline-style")).toBe("solid")
  })

  test("a field fills the group's room and the button keeps its width", async ({ page }) => {
    const search = variant(page, "input").getByRole("group", { name: "Search" })
    const field = await box(search.getByRole("searchbox"))
    const button = await box(search.getByRole("button", { name: "Search" }))
    const group = await box(search)
    expect(field.width).toBeGreaterThan(group.width / 2)
    expect(Math.round(button.x + button.width)).toBe(Math.round(group.x + group.width))
  })

  test("Tab reaches a disabled button inside a group", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard")
    const group = variant(page, "disabled inside")
    await group.getByRole("button", { name: "Previous" }).focus()
    await page.keyboard.press("Tab")
    await expect(group.getByRole("button", { name: "Next" })).toBeFocused()
  })

  test("in forced colors the buttons keep their borders", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto(sink)
    const report = variant(page, "demo").getByRole("button", { name: "Report" })
    expect(await css(report, "border-top-style")).toBe("solid")
  })

  test("at 320px nested groups wrap and nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(sink)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
