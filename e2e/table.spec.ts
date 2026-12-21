import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Table in a real browser, what jsdom cannot measure: row and heading sizes, the lines
// between rows, the fills under the pointer and on a selected row, the scroll box that
// becomes a keyboard stop only while it scrolls, RTL, forced colors and 320px. The
// rest of its list is in tests/table.test.tsx.

const sink = "/fixtures/table/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Table", () => {
  test("draws headings 40 tall in the muted colour, 14 medium, and cells with 8 around", async ({ page }) => {
    await openIn(page)
    const table = variant(page, "demo").locator("[data-slot=table]")
    const head = table.locator("[data-slot=table-head]").first()
    expect((await box(head)).height).toBe(40)
    expect(await css(head, "color")).toBe(await resolveColor(page, "var(--muted-foreground)"))
    expect(await css(head, "font-size")).toBe("14px")
    expect(await css(head, "font-weight")).toBe("500")
    expect(await css(head, "text-align")).toBe("start")
    const cell = table.locator("[data-slot=table-body] [data-slot=table-cell]").first()
    expect(await css(cell, "padding-top")).toBe("8px")
    expect(await css(cell, "padding-inline-start")).toBe("8px")
    expect(await css(table, "caption-side")).toBe("bottom")
  })

  test("draws a line under every body row but the last, in both themes", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openIn(page, theme)
      const rows = variant(page, "demo").locator("[data-slot=table-body] [data-slot=table-row]")
      const count = await rows.count()
      expect(count).toBeGreaterThan(2)
      expect(await css(rows.first(), "border-bottom-width")).toBe("1px")
      expect(await css(rows.first(), "border-bottom-color")).toBe(await resolveColor(page, "var(--border)"))
      expect(await css(rows.nth(count - 1), "border-bottom-width")).toBe("0px")
    }
  })

  test("fills the row under the pointer and gives the footer a faint fill and medium text", async ({ page, isMobile }) => {
    await openIn(page)
    const footer = variant(page, "footer").locator("[data-slot=table-footer]")
    expect(await css(footer, "background-color")).not.toBe("rgba(0, 0, 0, 0)")
    expect(await css(footer, "font-weight")).toBe("500")
    test.skip(isMobile, "no hover on a phone")
    const row = variant(page, "demo").locator("[data-slot=table-body] [data-slot=table-row]").first()
    expect(await css(row, "background-color")).toBe("rgba(0, 0, 0, 0)")
    await row.hover()
    expect(await css(row, "background-color")).not.toBe("rgba(0, 0, 0, 0)")
  })

  test("marks a selected row aria-selected and fills it; the heading's checkbox follows the rows", async ({ page }) => {
    await openIn(page)
    const section = variant(page, "selection")
    const selected = section.locator("[data-slot=table-row][aria-selected=true]")
    await expect(selected).toHaveCount(1)
    expect(await css(selected, "background-color")).toBe(await resolveColor(page, "var(--muted)"))
    const all = section.getByRole("checkbox", { name: "Select every file" })
    await expect(all).toHaveAttribute("aria-checked", "mixed")
    await all.click()
    await expect(section.locator("[data-slot=table-row][aria-selected=true]")).toHaveCount(await section.locator("[data-slot=table-body] [data-slot=table-row]").count())
    await expect(all).toHaveAttribute("aria-checked", "true")
  })

  test("says a heading's sort and turns it round on a press", async ({ page }) => {
    await openIn(page)
    const section = variant(page, "sort")
    const name = section.getByRole("columnheader", { name: /Name/ })
    await expect(name).toHaveAttribute("aria-sort", "ascending")
    const first = () => section.locator("[data-slot=table-body] [data-slot=table-row]").first().innerText()
    const before = await first()
    await name.getByRole("button").click()
    await expect(name).toHaveAttribute("aria-sort", "descending")
    expect(await first()).not.toBe(before)
  })

  test("makes the scroll box a named keyboard stop only while the table is wider than it", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await openIn(page)
    const container = variant(page, "scroll").locator("[data-slot=table-container]")
    await expect(container).toHaveAttribute("tabindex", "0")
    await expect(container).toHaveAttribute("role", "region")
    await expect(container).toHaveAccessibleName("Servers and their load.")
    expect(await container.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
    // A table that fits adds no Tab stop.
    const fits = variant(page, "demo").locator("[data-slot=table-container]")
    expect(await fits.getAttribute("tabindex")).toBeNull()
    expect(await fits.getAttribute("role")).toBeNull()
    if (isMobile) return
    await container.focus()
    await page.keyboard.press("ArrowRight")
    await expect.poll(() => container.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
    expect(await css(container, "outline-style")).toBe("solid")
  })

  test("ends numbers at the end of their column, with digits of one width", async ({ page }) => {
    await openIn(page)
    const amount = variant(page, "demo").locator("[data-slot=table-body] [data-slot=table-row]").first().locator("[data-slot=table-cell]").last()
    expect(await css(amount, "text-align")).toBe("end")
    expect(await css(amount, "font-variant-numeric")).toContain("tabular-nums")
  })

  test("in RTL runs its columns from the right", async ({ page }) => {
    await openIn(page)
    const heads = variant(page, "rtl").locator("[data-slot=table-head]")
    expect((await box(heads.first())).x).toBeGreaterThan((await box(heads.nth(1))).x)
  })

  test("paints a selected row Highlight under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const selected = variant(page, "selection").locator("[data-slot=table-row][aria-selected=true]")
    expect(await css(selected, "background-color")).toBe(await resolveColor(page, "Highlight"))
  })

  test("at 320px the page does not scroll sideways: a wide table scrolls inside its box", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    const container = variant(page, "scroll").locator("[data-slot=table-container]")
    expect(await container.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
    await expect(container).toHaveAttribute("tabindex", "0")
  })
})
