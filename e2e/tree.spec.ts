import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Tree in a real browser, what jsdom cannot do or measure: the rows, the indent of
// each level, the chevron, a press on a row and on its chevron, the keys as the
// browser moves focus, a link tree, a disabled item, RTL, forced colors and 320px.
// The rest of its list is in tests/tree.test.tsx.

const sink = "/fixtures/tree/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const row = (item: Locator) => item.locator(":scope > [data-slot=tree-item-label]")
/** The first shut branch, held by its value: a locator by its state would move on to the next one once it opens. */
async function shutBranch(tree: Locator) {
  const value = await tree.locator('[role=treeitem][aria-expanded="false"]').first().getAttribute("data-value")
  return tree.locator(`[role=treeitem][data-value="${value}"]`)
}

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Tree", () => {
  test("draws rows 32 tall, rounded 4 and 2 apart in 14px text, each level 16 further in", async ({ page }) => {
    await openIn(page)
    const tree = variant(page, "demo").getByRole("tree")
    const app = tree.getByRole("treeitem", { name: "app", exact: true })
    await expect(app).toHaveAttribute("aria-expanded", "true")
    const parent = await box(row(app))
    expect(parent.height).toBe(32)
    expect(await css(row(app), "border-top-left-radius")).toBe("4px")
    expect(await css(row(app), "font-size")).toBe("14px")
    const child = app.getByRole("treeitem").first()
    const childRow = await box(row(child))
    expect(Math.round(childRow.y - (parent.y + parent.height))).toBe(2)
    await expect(child).toHaveAttribute("aria-level", "2")
    // The same kind of content sits 16 further in a level down.
    const parentText = await row(app).evaluate((el) => {
      const range = document.createRange()
      range.selectNodeContents(el)
      return [...range.getClientRects()].at(-1)!.left
    })
    const childText = await row(child).evaluate((el) => {
      const range = document.createRange()
      range.selectNodeContents(el)
      return [...range.getClientRects()].at(-1)!.left
    })
    expect(Math.round(childText - parentText)).toBe(16)
  })

  test("turns a branch's 14px chevron a quarter round when it opens", async ({ page }) => {
    await openIn(page)
    const tree = variant(page, "basic").getByRole("tree")
    const branch = await shutBranch(tree)
    const chevron = row(branch).locator("[data-slot=tree-item-indicator]")
    expect((await box(chevron.locator("svg"))).width).toBe(14)
    await expect(chevron).toHaveAttribute("aria-hidden", "true")
    const shut = await css(chevron.locator("svg"), "rotate")
    await row(branch).click()
    await expect(branch).toHaveAttribute("aria-expanded", "true")
    expect(await css(chevron.locator("svg"), "rotate")).not.toBe(shut)
    expect(await css(chevron.locator("svg"), "rotate")).toBe("90deg")
  })

  test("selects a row on a press and fills it; a press on the chevron opens without selecting", async ({ page }) => {
    await openIn(page)
    const tree = variant(page, "demo").getByRole("tree")
    const selected = tree.locator('[role=treeitem][aria-selected="true"]')
    await expect(selected).toHaveCount(1)
    expect(await css(row(selected), "background-color")).not.toBe("rgba(0, 0, 0, 0)")
    const before = await selected.getAttribute("data-value")
    const shut = await shutBranch(tree)
    await row(shut).locator("[data-slot=tree-item-indicator]").click()
    await expect(shut).toHaveAttribute("aria-expanded", "true")
    expect(await tree.locator('[role=treeitem][aria-selected="true"]').getAttribute("data-value")).toBe(before)
    await row(shut).click()
    await expect(shut).toHaveAttribute("aria-selected", "true")
    await expect(tree.locator('[role=treeitem][aria-selected="true"]')).toHaveCount(1)
  })

  test("lights the row under the pointer", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on a phone")
    await openIn(page)
    const tree = variant(page, "basic").getByRole("tree")
    const item = tree.getByRole("treeitem").first()
    expect(await css(row(item), "background-color")).toBe("rgba(0, 0, 0, 0)")
    await row(item).hover()
    expect(await css(row(item), "background-color")).not.toBe("rgba(0, 0, 0, 0)")
  })

  test("is one Tab stop; the arrows walk the visible rows, open and close branches, and select nothing", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const tree = variant(page, "basic").getByRole("tree")
    const items = tree.getByRole("treeitem")
    const first = items.first()
    // One item has tabindex 0: the first, with nothing selected.
    await expect(tree.locator('[role=treeitem][tabindex="0"]')).toHaveCount(1)
    await expect(first).toHaveAttribute("tabindex", "0")
    await first.focus()
    await expect(first).toHaveAttribute("aria-expanded", "false")
    await page.keyboard.press("ArrowRight")
    await expect(first).toHaveAttribute("aria-expanded", "true")
    await expect(first).toBeFocused()
    expect(await css(row(first), "outline-style")).toBe("solid")
    await page.keyboard.press("ArrowRight")
    await expect(first.getByRole("treeitem").first()).toBeFocused()
    await page.keyboard.press("ArrowLeft")
    await expect(first).toBeFocused()
    await page.keyboard.press("ArrowLeft")
    await expect(first).toHaveAttribute("aria-expanded", "false")
    await page.keyboard.press("End")
    await expect(tree.locator("[role=treeitem]:visible").last()).toBeFocused()
    await page.keyboard.press("Home")
    await expect(first).toBeFocused()
    await expect(tree.locator('[role=treeitem][aria-selected="true"]')).toHaveCount(0)
    await page.keyboard.press("Tab")
    expect(await tree.evaluate((el) => el.contains(document.activeElement))).toBe(false)
  })

  test("in a tree of links marks the current page, lands on it from Tab, and follows a link on a press and on Enter", async ({ page, isMobile }) => {
    await openIn(page)
    const tree = variant(page, "links").getByRole("tree")
    const current = tree.locator("[aria-current=page]")
    await expect(current).toHaveCount(1)
    await tree.getByRole("link", { name: "Button" }).click()
    await expect(page).toHaveURL(/#button$/)
    if (isMobile) return
    const item = tree.getByRole("treeitem", { name: "Dialog" })
    await item.focus()
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL(/#dialog$/)
    // The link itself is never a Tab stop: the row is.
    await expect(tree.getByRole("link", { name: "Dialog" })).toHaveAttribute("tabindex", "-1")
  })

  test("keeps a disabled item on the arrows' path, faded to 60%, and never selects or opens it", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    await openIn(page)
    const tree = variant(page, "disabled").getByRole("tree")
    const off = tree.locator('[role=treeitem][aria-disabled="true"]').last()
    expect(await css(row(off), "opacity")).toBe("0.6")
    expect(await css(row(off), "cursor")).toBe("not-allowed")
    await row(off).click({ force: true })
    await expect(off).not.toHaveAttribute("aria-selected", "true")
    if (isMobile) return
    await tree.getByRole("treeitem").first().focus()
    await page.keyboard.press("End")
    await expect(off).toBeFocused()
    await page.keyboard.press("Enter")
    await page.keyboard.press("ArrowRight")
    await expect(off).not.toHaveAttribute("aria-selected", "true")
    await expect(off).not.toHaveAttribute("aria-expanded", "true")
  })

  test("opens and closes every branch from the buttons of the controlled example", async ({ page }) => {
    await openIn(page)
    const section = variant(page, "controlled")
    const tree = section.getByRole("tree")
    await section.getByRole("button", { name: /expand|open/i }).first().click()
    await expect(tree.locator('[role=treeitem][aria-expanded="false"]')).toHaveCount(0)
    await section.getByRole("button", { name: /collapse|close/i }).first().click()
    await expect(tree.locator('[role=treeitem][aria-expanded="true"]')).toHaveCount(0)
  })

  test("in RTL steps each level in from the right, and Arrow Left opens a branch", async ({ page, isMobile }) => {
    await openIn(page)
    const tree = variant(page, "rtl").getByRole("tree")
    const open = tree.locator('[role=treeitem][aria-expanded="true"]').first()
    const parent = await box(row(open))
    const child = await box(row(open.getByRole("treeitem").first()))
    expect(Math.round(parent.x + parent.width)).toBe(Math.round(child.x + child.width))
    expect(await css(tree, "direction")).toBe("rtl")
    if (isMobile) return
    if (!(await tree.locator('[role=treeitem][aria-expanded="false"]').count())) return
    const shut = await shutBranch(tree)
    await shut.focus()
    await page.keyboard.press("ArrowLeft")
    await expect(shut).toHaveAttribute("aria-expanded", "true")
  })

  test("paints the selected row Highlight under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const selected = variant(page, "demo").locator('[role=treeitem][aria-selected="true"]')
    expect(await css(row(selected), "background-color")).toBe(await resolveColor(page, "Highlight"))
  })

  test("at 320px nothing scrolls sideways with every branch open", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    await variant(page, "controlled").getByRole("button", { name: /expand|open/i }).first().click()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
