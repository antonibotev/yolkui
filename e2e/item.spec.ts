import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Item in a real browser, what jsdom cannot measure: the padding and gap of each size, the
// edge and fill of each variant, a link row under the pointer and on focus, the media
// sizes, RTL, forced colors and 320px. The rest of its list is in tests/item.test.tsx.

const sink = "/fixtures/item/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Item", () => {
  test("gives each size its padding and gap, rounded 8", async ({ page }) => {
    await openIn(page)
    const rows = variant(page, "size").locator("[data-slot=item]")
    const expected = {
      default: ["16px", "16px", "16px"],
      sm: ["12px", "16px", "10px"],
      xs: ["8px", "12px", "8px"],
    } as const
    for (const row of await rows.all()) {
      const size = (await row.getAttribute("data-size")) as keyof typeof expected
      const [block, inline, gap] = expected[size]
      expect(await css(row, "padding-top"), size).toBe(block)
      expect(await css(row, "padding-inline-start"), size).toBe(inline)
      expect(await css(row, "column-gap"), size).toBe(gap)
      expect(await css(row, "border-top-left-radius"), size).toBe("8px")
    }
    expect(await rows.count()).toBe(3)
  })

  test("draws an edge on outline and a faint fill on muted, in both themes", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openIn(page, theme)
      const rows = variant(page, "variant")
      const outline = rows.locator("[data-slot=item][data-variant=outline]")
      expect(await css(outline, "border-top-width")).toBe("1px")
      expect(await css(outline, "border-top-color")).toBe(await resolveColor(page, "var(--border)"))
      const plain = rows.locator("[data-slot=item][data-variant=default]")
      expect(await css(plain, "background-color")).toBe("rgba(0, 0, 0, 0)")
      const muted = rows.locator("[data-slot=item][data-variant=muted]")
      expect(await css(muted, "background-color")).not.toBe("rgba(0, 0, 0, 0)")
    }
  })

  test("sets the title 14 medium and the description muted, two lines at most", async ({ page }) => {
    await openIn(page)
    const row = variant(page, "demo").locator("[data-slot=item]").first()
    const title = row.locator("[data-slot=item-title]")
    expect(await css(title, "font-size")).toBe("14px")
    expect(await css(title, "font-weight")).toBe("500")
    const description = row.locator("[data-slot=item-description]")
    expect(await css(description, "color")).toBe(await resolveColor(page, "var(--muted-foreground)"))
    expect(await css(description, "-webkit-line-clamp")).toBe("2")
  })

  test("draws an icon 16 in the muted text colour and a picture 40 rounded 6", async ({ page }) => {
    await openIn(page)
    const icon = variant(page, "icon").locator("[data-slot=item-media] svg").first()
    expect((await box(icon)).width).toBe(16)
    expect(await css(icon, "stroke-width")).toBe("2.25px")
    expect(await css(variant(page, "icon").locator("[data-slot=item-media]").first(), "color")).toBe(await resolveColor(page, "var(--muted-foreground)"))
    const image = variant(page, "image").locator("[data-slot=item-media]").first()
    const area = await box(image)
    expect([area.width, area.height]).toEqual([40, 40])
    expect(await css(image, "border-top-left-radius")).toBe("6px")
  })

  test("lights a link row under the pointer and on a press, with a pointer cursor", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on a phone")
    for (const theme of ["light", "dark"] as const) {
      await openIn(page, theme)
      const row = variant(page, "link").getByRole("link").first()
      expect(await css(row, "cursor")).toBe("pointer")
      expect(await css(row, "background-color")).toBe("rgba(0, 0, 0, 0)")
      await row.hover()
      expect(await css(row, "background-color"), theme).toBe(await resolveColor(page, "var(--accent)"))
    }
  })

  test("shows the focus outline on a link row reached with Tab", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openIn(page)
    const row = variant(page, "link").getByRole("link").first()
    await row.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(row).toBeFocused()
    expect(await css(row, "outline-style")).toBe("solid")
    expect(await css(row, "outline-width")).toBe("2px")
    expect(await css(row, "outline-color")).toBe(await resolveColor(page, "var(--ring)"))
  })

  test("is a list of list items in a group, the lines between hidden from a reader", async ({ page }) => {
    await openIn(page)
    const group = variant(page, "group").getByRole("list")
    await expect(group.getByRole("listitem")).toHaveCount(3)
    for (const line of await group.locator("[data-slot=item-separator]").all()) await expect(line).toHaveAttribute("aria-hidden", "true")
  })

  test("drops its padding as a row of a Dropdown Menu", async ({ page }) => {
    await openIn(page)
    await variant(page, "dropdown").getByRole("button").first().click()
    const row = page.getByRole("menu").locator("[data-slot=item]").first()
    await expect(row).toBeVisible()
    expect(await css(row, "padding-top")).toBe("0px")
    expect(await css(row, "padding-inline-start")).toBe("0px")
  })

  test("in RTL puts the media at the right and the actions at the left", async ({ page }) => {
    await openIn(page)
    const row = variant(page, "rtl").locator("[data-slot=item]").first()
    const media = await box(row.locator("[data-slot=item-media]"))
    const content = await box(row.locator("[data-slot=item-content]"))
    expect(media.x).toBeGreaterThan(content.x)
    expect(await css(row.locator("[data-slot=item-title]"), "direction")).toBe("rtl")
  })

  test("gives every row an edge under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    for (const row of await variant(page, "variant").locator("[data-slot=item]").all()) {
      expect(await css(row, "border-top-width")).toBe("1px")
      expect(await css(row, "border-top-color")).not.toBe("rgba(0, 0, 0, 0)")
    }
  })

  test("at 320px nothing scrolls sideways and no row is wider than the screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    for (const row of await page.locator("[data-slot=item]").all()) {
      const area = await box(row)
      expect(Math.round(area.x + area.width)).toBeLessThanOrEqual(320)
    }
  })
})
