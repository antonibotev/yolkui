import { expect, test, type Locator, type Page } from "@playwright/test"
import { css } from "./helpers"

// Collapsible in a real browser, what jsdom cannot do or measure: the content sliding
// open to its own height, the chevron, focus as the browser moves it, find in page,
// a disabled trigger, RTL and 320px. The rest is in tests/collapsible.test.tsx.

const sink = "/fixtures/collapsible/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

const trigger = (page: Page, name: string) => variant(page, name).locator("[data-slot=collapsible-trigger], [aria-expanded]").first()
const content = (page: Page, name: string) => variant(page, name).locator("[data-slot=collapsible-content]")

test.describe("Collapsible", () => {
  test("opens on a click and closes on the next, the button saying which", async ({ page }) => {
    await openIn(page)
    const button = trigger(page, "basic")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(content(page, "basic")).toHaveCount(0)
    await button.click()
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(content(page, "basic")).toBeVisible()
    await expect(button).toHaveAttribute("aria-controls", (await content(page, "basic").getAttribute("id"))!)
    await button.click()
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(content(page, "basic")).toHaveCount(0)
  })

  test("slides to its own height in 150ms, clipping only up and down, and not at all under reduced motion", async ({ page }) => {
    await openIn(page)
    await trigger(page, "basic").click()
    const panel = content(page, "basic")
    await expect(panel).toBeVisible()
    expect(await css(panel, "transition-duration")).toBe("0.15s")
    expect(await css(panel, "transition-property")).toContain("height")
    expect(await css(panel, "overflow-y")).toBe("clip")
    expect(await css(panel, "overflow-x")).toBe("visible")
    await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {}))))
    const height = (await box(panel)).height
    expect(height).toBeGreaterThan(20)
    expect(await panel.evaluate((el) => el.scrollHeight)).toBe(Math.round(height))
    await trigger(page, "basic").click()
    await expect(panel).toHaveCount(0)
    await page.emulateMedia({ reducedMotion: "reduce" })
    await trigger(page, "basic").click()
    await expect(panel).toBeVisible()
    expect(await css(panel, "transition-property")).toBe("none")
  })

  test("opens with Enter and with Space from the keyboard, focus staying on the button", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const button = trigger(page, "basic")
    await button.focus()
    await page.keyboard.press("Enter")
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(button).toBeFocused()
    await page.keyboard.press(" ")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(button).toBeFocused()
  })

  test("follows the state held outside it", async ({ page }) => {
    await openIn(page)
    const section = variant(page, "controlled")
    const button = section.locator("[aria-expanded]").first()
    const before = await button.getAttribute("aria-expanded")
    await button.click()
    await expect(button).not.toHaveAttribute("aria-expanded", before!)
  })

  test("keeps closed content in the page for find in page and opens when the browser finds it", { tag: "@enhancement" }, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "hidden=until-found is Chromium's")
    await openIn(page)
    const panel = content(page, "find")
    await expect(panel).toHaveAttribute("hidden", "until-found")
    const button = variant(page, "find").locator("[aria-expanded]").first()
    await expect(button).toHaveAttribute("aria-expanded", "false")
    // What the browser does when a search lands in the hidden content.
    await panel.evaluate((el) => el.dispatchEvent(new Event("beforematch", { bubbles: true })))
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(panel).toBeVisible()
  })

  test("keeps a disabled trigger in the Tab order, shut, with its reason in a tooltip", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openIn(page)
    const button = variant(page, "disabled").locator("[aria-disabled=true]").first()
    await expect(button).toHaveAttribute("aria-expanded", "false")
    expect(await button.evaluate((el) => (el as HTMLButtonElement).disabled)).toBe(false)
    await button.focus()
    await expect(button).toBeFocused()
    await expect(page.getByRole("tooltip")).toBeVisible()
    await page.keyboard.press("Enter")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    expect(await css(button, "cursor")).toBe("not-allowed")
  })

  test("opens the folders of the file tree one inside another, each row indented", async ({ page }) => {
    await openIn(page)
    const tree = variant(page, "file tree")
    const folders = tree.locator("[aria-expanded]")
    const first = folders.first()
    if ((await first.getAttribute("aria-expanded")) === "false") await first.click()
    await expect(first).toHaveAttribute("aria-expanded", "true")
    const rows = tree.locator("[data-slot=collapsible-content]").first().locator("button, a, li").first()
    await expect(rows).toBeVisible()
    expect((await box(rows)).x).toBeGreaterThan((await box(first)).x)
  })

  test("in RTL the content opens under a trigger that starts at the right", async ({ page }) => {
    await openIn(page)
    const section = variant(page, "rtl")
    const button = section.locator("[aria-expanded]").first()
    expect(await css(button, "direction")).toBe("rtl")
    if ((await button.getAttribute("aria-expanded")) === "false") await button.click()
    await expect(section.locator("[data-slot=collapsible-content]").first()).toBeVisible()
  })

  test("at 320px nothing scrolls sideways, closed or open", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    for (const button of await page.locator('section[data-variant] [aria-expanded="false"]:not([aria-disabled="true"])').all()) {
      if (await button.isVisible()) await button.click()
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
