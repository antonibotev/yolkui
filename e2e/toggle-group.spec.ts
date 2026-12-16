import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Toggle Group in a real browser, what jsdom cannot do or measure: the gap, joined
// items' corners and shared borders, sizes, the focused item above its neighbours,
// focus as the browser moves it in RTL, disabled, forced colors and 320px. The rest
// of its list is in tests/toggle-group.test.tsx.

const sink = "/fixtures/toggle-group/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

/** The gaps between neighbouring items, in px. */
async function gaps(group: Locator, axis: "x" | "y" = "x") {
  const boxes = await Promise.all((await group.getByRole("button").all()).map(box))
  return boxes.slice(1).map((b, i) => (axis === "x" ? b.x - (boxes[i].x + boxes[i].width) : b.y - (boxes[i].y + boxes[i].height)))
}

const corners = (item: Locator) =>
  item.evaluate((el) => {
    const s = getComputedStyle(el)
    return [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius]
  })

test.describe("Toggle Group", () => {
  test("items sit 4px apart by default and 8px at spacing 2", async ({ page }) => {
    await openSink(page)
    expect(await gaps(variant(page, "single").getByRole("group"))).toEqual([4, 4])
    expect(await gaps(variant(page, "spacing 2").getByRole("group"))).toEqual([8])
  })

  test("joined items touch, only the ends keep their corners, and outline items share one border at each seam", async ({ page }) => {
    await openSink(page)
    const joined = variant(page, "joined default").getByRole("group")
    expect(await gaps(joined)).toEqual([0, 0])
    const [first, middle, last] = await joined.getByRole("button").all()
    expect(await corners(first)).toEqual(["8px", "0px", "0px", "8px"])
    expect(await corners(middle)).toEqual(["0px", "0px", "0px", "0px"])
    expect(await corners(last)).toEqual(["0px", "8px", "8px", "0px"])

    const status = variant(page, "outline").getByRole("group", { name: "Status" })
    const items = await status.getByRole("button").all()
    expect(await css(items[0], "border-left-width")).toBe("1px")
    for (const item of items.slice(1)) expect(await css(item, "border-left-width")).toBe("0px")
    expect(await gaps(status)).toEqual([0, 0])
  })

  test("a joined vertical group keeps the top and bottom corners and shares one border between rows", async ({ page }) => {
    await openSink(page)
    const density = variant(page, "outline").getByRole("group", { name: "Density" })
    expect(await gaps(density, "y")).toEqual([0])
    const [top, bottom] = await density.getByRole("button").all()
    expect(await corners(top)).toEqual(["8px", "8px", "0px", "0px"])
    expect(await corners(bottom)).toEqual(["0px", "0px", "8px", "8px"])
    expect(await css(bottom, "border-top-width")).toBe("0px")
    expect((await box(top)).width).toBe((await box(bottom)).width)
  })

  test("a joined pill group rounds only its two ends", async ({ page }) => {
    await openSink(page)
    const [list, grid] = await variant(page, "sizes").getByRole("group", { name: "View, default" }).getByRole("button").all()
    const [tl, , , bl] = await corners(list)
    const [, tr, br] = await corners(grid)
    for (const r of [tl, bl, tr, br]) expect(parseFloat(r)).toBeGreaterThanOrEqual(18)
    expect((await corners(list))[1]).toBe("0px")
  })

  test("size on the group sets every item, 28 · 32 · 36 · 40, and an icon item is square", async ({ page }) => {
    await openSink(page)
    const heights = []
    for (const size of ["xs", "sm", "default", "lg"]) {
      const item = variant(page, "sizes").getByRole("group", { name: `Text alignment, ${size}` }).getByRole("button").first()
      const b = await box(item)
      expect(b.width).toBe(b.height)
      heights.push(b.height)
    }
    expect(heights).toEqual([28, 32, 36, 40])
  })

  test("the focused item rises above its neighbours, so its outline is never cut", { tag: "@enhancement" }, async ({ page }) => {
    await openSink(page)
    const status = variant(page, "outline").getByRole("group", { name: "Status" })
    await status.getByRole("button", { name: "Open" }).focus()
    await page.keyboard.press("ArrowRight")
    const draft = status.getByRole("button", { name: "Draft" })
    await expect(draft).toBeFocused()
    expect(await css(draft, "z-index")).toBe("10")
    expect(await css(draft, "outline-style")).toBe("solid")
  })

  test("in RTL the first item sits on the right with the start corners, and ArrowLeft moves to the next", async ({ page }) => {
    await openSink(page)
    const group = variant(page, "rtl").getByRole("group")
    const [first, second] = await group.getByRole("button").all()
    expect((await box(first)).x).toBeGreaterThan((await box(second)).x)
    expect(await corners(first)).toEqual(["0px", "8px", "8px", "0px"])
    await first.focus()
    await page.keyboard.press("ArrowLeft")
    await expect(second).toBeFocused()
  })

  test("a disabled item fades to 60%, points not-allowed, shows its reason and never changes", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    await openSink(page)
    const justify = variant(page, "disabled").getByRole("button", { name: "Justify" })
    expect(await css(justify, "opacity")).toBe("0.6")
    expect(await css(justify, "cursor")).toBe("not-allowed")
    if (!isMobile) {
      await justify.hover()
      await expect(page.getByRole("tooltip")).toHaveText("Justify needs a column wider than 40 characters")
    }
    await justify.click({ force: true })
    await expect(justify).toHaveAttribute("aria-pressed", "false")
  })

  test("in forced colors a pressed item is Highlight and a disabled one GrayText", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const on = variant(page, "joined default").getByRole("button", { name: "Joined center" })
    expect(await css(on, "background-color")).toBe(await resolveColor(page, "Highlight"))
    const locked = variant(page, "disabled group").getByRole("button", { name: "Locked center" })
    expect(await css(locked, "color")).toBe(await resolveColor(page, "GrayText"))
    expect(await css(locked, "opacity")).toBe("1")
  })

  test("the controlled group reports each change", async ({ page }) => {
    await openSink(page)
    await variant(page, "controlled").getByRole("button", { name: "Controlled right" }).click()
    await expect(page.getByTestId("controlled-value")).toHaveText("right")
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openSink(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
