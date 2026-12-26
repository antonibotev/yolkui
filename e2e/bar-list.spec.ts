import { expect, test, type Page } from "@playwright/test"

// Bar List in a real browser: the length of the bars, the size of a row, the focus outline and 320px.
// The rest of its list is in tests/bar-list.test.tsx.

const sink = "/fixtures/bar-list/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

test.describe("Bar List", () => {
  test("a row is 32px high and 4px from the next", async ({ page }) => {
    await page.goto(sink)
    const [a, b] = await Promise.all([0, 1].map((i) => variant(page, "demo").getByRole("listitem").nth(i).boundingBox()))
    expect([a!.height, b!.y - a!.y]).toEqual([32, 36])
  })

  test("a linked row is one Tab stop with an outline", { tag: "@enhancement" }, async ({ page, browserName, isMobile }) => {
    test.skip(browserName === "webkit" || isMobile, "Safari leaves links out of the Tab order by default")
    await page.goto(sink)
    const links = variant(page, "links").getByRole("link")
    await links.first().focus()
    await page.keyboard.press("Tab")
    await expect(links.nth(1)).toBeFocused()
    expect(await variant(page, "links").getByRole("listitem").nth(1).evaluate((el) => [el, ...el.querySelectorAll("*")].some((node) => [undefined, "::before", "::after"].some((part) => getComputedStyle(node, part).outlineStyle === "solid")))).toBe(true)
  })

  test("fits a 320px screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(sink)
    await expect(page.locator("section[data-variant]").first()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
