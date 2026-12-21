import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Pagination in a real browser, what jsdom cannot do or measure: the constant width
// while clicking through, one row per screen width (seven places, or five on a phone),
// sizes, the current page's look, focus kept on an inactive Previous, links followed
// with Enter, RTL, forced colors and 320px. The rest of its list is in
// tests/pagination.test.tsx.

const sink = "/fixtures/pagination/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const visibleButtons = (scope: Locator) => scope.locator("button:visible, a:visible, [role=link]:visible")

async function openSink(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Pagination", () => {
  test("the row keeps its width on every page while Next is pressed, so Next stays under the pointer", async ({ page, isMobile }) => {
    test.skip(isMobile, "the phone row is tested at 320px")
    await openSink(page)
    const nav = variant(page, "demo").getByRole("navigation")
    const next = nav.getByRole("button", { name: "Go to next page" }).filter({ visible: true })
    const first = await box(nav.locator("ul:visible"))
    const nextAt = await box(next)
    for (let i = 0; i < 10; i++) {
      await next.click()
      expect((await box(nav.locator("ul:visible"))).width).toBe(first.width)
      expect((await box(next)).x).toBe(nextAt.x)
    }
    await expect(nav.locator("[aria-current=page]:visible")).toHaveText("20")
    await expect(next).toHaveAttribute("aria-disabled", "true")
  })

  test("a wide screen shows seven places; a phone shows five and arrows without words, and nothing scrolls at 320", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 })
    await openSink(page)
    const nav = variant(page, "demo").getByRole("navigation")
    await expect(nav.locator("li:visible")).toHaveCount(9)
    await page.setViewportSize({ width: 320, height: 640 })
    await expect(nav.locator("li:visible")).toHaveCount(7)
    expect(await nav.getByRole("button", { name: "Go to next page" }).filter({ visible: true }).innerText()).toBe("")
    expect((await box(nav.locator("ul:visible"))).width).toBeLessThanOrEqual(288)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })

  test("compact is five places and arrows at every width", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 })
    await openSink(page)
    const nav = variant(page, "compact").getByRole("navigation")
    await expect(nav.locator("li:visible")).toHaveCount(7)
  })

  test("siblings={2} shows nine places", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 })
    await openSink(page)
    const wider = variant(page, "many").getByRole("navigation", { name: "Search results pages, wider" })
    await expect(wider.locator("li:visible")).toHaveCount(11)
  })

  test("sizes are Button's, 28 · 32 · 36 · 40, and a page is at least square", async ({ page, isMobile }) => {
    test.skip(isMobile, "lg narrows to 36 on a phone, tested in jsdom")
    await openSink(page)
    const heights = []
    for (const name of ["Extra small pages", "Small pages", "Default pages", "Large pages"]) {
      const current = variant(page, "sizes").getByRole("navigation", { name, exact: true }).locator("[aria-current=page]:visible")
      const b = await box(current)
      expect(b.width).toBeGreaterThanOrEqual(b.height)
      heights.push(b.height)
    }
    expect(heights).toEqual([28, 32, 36, 40])
  })

  for (const theme of ["light", "dark"] as const) {
    test(`the current page is the outline button at full strength; the others ghost · ${theme}`, async ({ page }) => {
      await openSink(page, theme)
      const nav = variant(page, "demo").getByRole("navigation")
      const current = nav.locator("[aria-current=page]:visible")
      expect(await css(current, "color")).toBe(await resolveColor(page, "var(--foreground)"))
      expect(await css(current, "border-top-color"), "the outline button's edge").toBe(await resolveColor(page, "var(--outline-border)"))
      expect(await css(current, "border-top-width")).toBe("1px")
      const other = nav.getByRole("button", { name: "Page 1", exact: true }).filter({ visible: true })
      expect(await css(other, "border-top-width")).toBe("0px")
      expect(await css(other, "color")).not.toBe(await resolveColor(page, "var(--foreground)"))
    })
  }

  test("pressing Previous down to the first page keeps focus on it, inactive and still in the Tab order", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openSink(page)
    const nav = variant(page, "controlled").getByRole("navigation")
    const previous = nav.getByRole("button", { name: "Go to previous page" }).filter({ visible: true })
    await previous.focus()
    await page.keyboard.press("Enter")
    await expect(page.getByTestId("controlled-page")).toHaveText("1")
    await expect(previous).toBeFocused()
    await expect(previous).toHaveAttribute("aria-disabled", "true")
    expect(await css(previous, "opacity")).toBe("0.6")
    expect(await css(previous, "outline-style")).toBe("solid")
    await page.keyboard.press("Enter")
    await expect(page.getByTestId("controlled-page")).toHaveText("1")
  })

  test("Enter on a page link follows it to that page", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Enter on a phone")
    await openSink(page)
    const link = variant(page, "links").getByRole("link", { name: "Page 3", exact: true }).filter({ visible: true })
    await link.focus()
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL(/\?page=3$/)
  })

  test("a router link changes the address without a reload", async ({ page }) => {
    await openSink(page)
    await page.evaluate(() => ((window as unknown as { marker: number }).marker = 1))
    await variant(page, "router").getByRole("link", { name: "Page 2", exact: true }).filter({ visible: true }).click()
    await expect(page).toHaveURL(/\?page=2$/)
    expect(await page.evaluate(() => (window as unknown as { marker?: number }).marker)).toBe(1)
  })

  test("in RTL the row starts at the right and the chevrons point the other way", async ({ page }) => {
    await openSink(page)
    const nav = variant(page, "rtl").getByRole("navigation")
    await expect(visibleButtons(nav).first()).toBeVisible()
    const items = await visibleButtons(nav).all()
    expect((await box(items[0])).x).toBeGreaterThan((await box(items[1])).x)
    expect(await css(items[0].locator("svg"), "scale")).toBe("-1 1")
  })

  test("in forced colors the current page is Highlight with HighlightText", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await openSink(page)
    const current = variant(page, "demo").locator("[aria-current=page]:visible")
    expect(await css(current, "background-color")).toBe(await resolveColor(page, "Highlight"))
    expect(await css(current, "color")).toBe(await resolveColor(page, "HighlightText"))
  })
})
