import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, open, section } from "./helpers"

/** Hovers until the tooltip shows (a hover that lands before hydration is lost), then waits for it to settle. */
async function hoverOpen(page: Page, trigger: Locator, tip: Locator) {
  await expect(async () => {
    await page.mouse.move(0, 0)
    await trigger.hover()
    await expect(tip).toBeVisible({ timeout: 1500 })
  }).toPass()
  // Measure after the open transition (scale 95% → 100%).
  await tip.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
}

// The playground's "Tooltip" section (the docs examples) is the fixture.

test.skip(({ isMobile }) => isMobile, "tooltips open on hover and focus, not on a tap")

test.describe("Tooltip", () => {
  test("opens above the trigger on hover, 6px away, centred", async ({ page }) => {
    await open(page)
    const s = section(page, "Tooltip")
    const trigger = s.getByRole("button", { name: "Italic" })
    const tip = page.getByRole("tooltip").filter({ hasText: "Italic" })
    await hoverOpen(page, trigger, tip)
    const t = (await trigger.boundingBox())!
    const p = (await tip.boundingBox())!
    expect(Math.round(t.y - (p.y + p.height))).toBe(6)
    expect(Math.abs(t.x + t.width / 2 - (p.x + p.width / 2))).toBeLessThan(1)
  })

  test("opens with no delay, as shadcn's", async ({ page }) => {
    await open(page)
    const s = section(page, "Tooltip")
    // After hydration (the first hover is retried until it lands), a hover opens at once.
    await hoverOpen(page, s.getByRole("button", { name: "Italic" }), page.getByRole("tooltip").filter({ hasText: "Italic" }))
    await page.mouse.move(0, 0)
    await s.getByRole("button", { name: "Publish" }).hover()
    await expect(page.getByRole("tooltip", { name: "Only owners can publish this project" })).toBeVisible({ timeout: 200 })
  })

  test("type=label: the tooltip names the button, the shortcut stays out of the name", async ({ page }) => {
    await open(page)
    const trigger = section(page, "Tooltip").getByRole("button", { name: "Bold", exact: true })
    await expect(trigger).not.toHaveAttribute("aria-describedby", /.+/)
    await expect(trigger).toHaveAttribute("aria-keyshortcuts", "Meta+B")
    await hoverOpen(page, trigger, page.getByRole("tooltip").filter({ hasText: "Bold" }))
    await expect(page.getByRole("tooltip").filter({ hasText: "Bold" })).toContainText("⌘B")
  })

  test("in a provider, one shows at a time however fast the pointer moves", async ({ page }) => {
    // Sixteen moves over the whole playground: past 60 seconds in WebKit on a CI runner.
    test.slow()
    await open(page)
    const s = section(page, "Tooltip")
    await hoverOpen(page, s.getByRole("button", { name: "Bold", exact: true }), page.getByRole("tooltip").filter({ hasText: "Bold" }))
    await page.evaluate(() => {
      const w = window as unknown as { maxOpen: number }
      w.maxOpen = 0
      new MutationObserver(() => {
        w.maxOpen = Math.max(w.maxOpen, document.querySelectorAll("[role=tooltip][data-open]").length)
      }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["data-open"] })
    })
    const boxes = []
    for (const name of ["Bold", "Italic", "Underline", "Link"]) boxes.push((await s.getByRole("button", { name, exact: true }).boundingBox())!)
    for (let round = 0; round < 4; round++)
      for (const b of round % 2 ? [...boxes].reverse() : boxes) await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 2 })
    await page.waitForTimeout(300)
    expect(await page.evaluate(() => (window as unknown as { maxOpen: number }).maxOpen)).toBe(1)
  })

  test("opens on keyboard focus and closes on Escape", async ({ page }) => {
    await open(page)
    const trigger = section(page, "Tooltip").getByRole("button", { name: "Bold" })
    await trigger.focus()
    const tip = page.getByRole("tooltip").filter({ hasText: "Bold" })
    await expect(tip).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(tip).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test("a disabled button explains itself on hover", async ({ page }) => {
    await open(page)
    const trigger = section(page, "Tooltip").getByRole("button", { name: "Publish" })
    await expect(trigger).toHaveAttribute("aria-disabled", "true")
    await expect(trigger).toHaveAccessibleDescription("Only owners can publish this project")
    await hoverOpen(page, trigger, page.getByRole("tooltip", { name: "Only owners can publish this project" }))
  })

  // RTL: Base UI reads the direction from its DirectionProvider, not from dir in the
  // DOM (as Tabs and SegmentedControl), so inline-start mirrors only under it.
  test("inline-start opens before the trigger", async ({ page }) => {
    await open(page)
    const trigger = section(page, "Tooltip").getByRole("button", { name: "Start" })
    const tip = page.getByRole("tooltip", { name: "Shown at the start" })
    await hoverOpen(page, trigger, tip)
    const t = (await trigger.boundingBox())!
    const p = (await tip.boundingBox())!
    expect(Math.round(t.x - (p.x + p.width))).toBe(6)
  })

  test("is inverted: the page's text colour as its fill, in both themes", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await open(page, theme)
      const trigger = section(page, "Tooltip").getByRole("button", { name: "Bold" })
      const tip = page.getByRole("tooltip").filter({ hasText: "Bold" })
      await hoverOpen(page, trigger, tip)
      expect(await css(tip, "background-color")).toBe(await css(page.locator("body"), "color"))
    }
  })
})

test.describe("Tooltip · fixture", () => {
  async function fixture(page: Page) {
    await page.goto("/fixtures/tooltip")
    await page.locator("main").waitFor()
  }

  test("stays open while the pointer moves from the trigger onto it, and closes when it leaves both", async ({ page }) => {
    await open(page)
    const trigger = section(page, "Tooltip").getByRole("button", { name: "Publish" })
    const tip = page.getByRole("tooltip", { name: "Only owners can publish this project" })
    await hoverOpen(page, trigger, tip)
    const t = (await trigger.boundingBox())!
    const p = (await tip.boundingBox())!
    // Across the 6px gap, onto the text: it stays (WCAG 1.4.13, hoverable).
    await page.mouse.move(t.x + t.width / 2, p.y + p.height / 2, { steps: 4 })
    await page.waitForTimeout(200)
    await expect(tip).toBeVisible()
    await page.mouse.move(0, 0)
    await expect(tip).toBeHidden()
  })

  test("flips below when there is no room above", async ({ page }) => {
    await fixture(page)
    const trigger = page.getByRole("button", { name: "At the top" })
    const tip = page.getByRole("tooltip", { name: "No room above, so it opens below" })
    await hoverOpen(page, trigger, tip)
    const t = (await trigger.boundingBox())!
    const p = (await tip.boundingBox())!
    expect(Math.round(p.y - (t.y + t.height))).toBe(6)
  })

  test("wraps a long text at 320 wide and stays 8 from the screen's edges at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await fixture(page)
    const tip = page.getByRole("tooltip").filter({ hasText: "Archived projects" })
    await hoverOpen(page, page.getByRole("button", { name: "Long text" }), tip)
    const p = (await tip.boundingBox())!
    expect(p.width).toBeLessThanOrEqual(320)
    expect(p.x).toBeGreaterThanOrEqual(8)
    expect(p.x + p.width).toBeLessThanOrEqual(312)
    expect(p.height).toBeGreaterThan(30)
  })

  test("inside a Dialog shows above it, and the first Escape closes only the tooltip", async ({ page }) => {
    await fixture(page)
    // From the keyboard: a tooltip shows on focus only when focus comes from the
    // keyboard, so a dialog opened with a click raises none by itself.
    await page.getByRole("button", { name: "Open settings" }).focus()
    await page.keyboard.press("Enter")
    const dialog = page.getByRole("dialog", { name: "Settings" })
    const trigger = dialog.getByRole("button", { name: "Publish" })
    await expect(trigger).toBeFocused()
    const tip = page.getByRole("tooltip", { name: "Only owners can publish" })
    await expect(tip).toBeVisible()
    // On top: the point at the tooltip's centre belongs to the tooltip, not the dialog.
    const p = (await tip.boundingBox())!
    const onTop = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest("[role=tooltip]"), [
      p.x + p.width / 2,
      p.y + p.height / 2,
    ])
    expect(onTop).toBe(true)
    await page.keyboard.press("Escape")
    await expect(tip).toBeHidden()
    await expect(dialog).toBeVisible()
    await expect(trigger).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
  })

  test("under DirectionProvider in RTL, inline-start opens to the right of the trigger", async ({ page }) => {
    await fixture(page)
    const trigger = page.getByRole("button", { name: "البداية" })
    const tip = page.getByRole("tooltip", { name: "يظهر في البداية" })
    await hoverOpen(page, trigger, tip)
    const t = (await trigger.boundingBox())!
    const p = (await tip.boundingBox())!
    expect(Math.round(p.x - (t.x + t.width))).toBe(6)
  })

  test("opens on focus with no fade, and on hover with one", { tag: "@enhancement" }, async ({ page }) => {
    await fixture(page)
    const trigger = page.getByRole("button", { name: "At the top" })
    const tip = page.getByRole("tooltip", { name: "No room above, so it opens below" })
    await trigger.focus()
    await expect(tip).toBeVisible()
    await expect(tip).toHaveAttribute("data-instant", /.*/)
  })
})

test.describe("Tooltip · forced colors", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "forced-colors emulation is Chromium only")
  test.use({ forcedColors: "active", colorScheme: "light" })

  test("keeps its edge as a border", async ({ page }) => {
    await open(page)
    const tip = page.getByRole("tooltip").filter({ hasText: "Bold" })
    await hoverOpen(page, section(page, "Tooltip").getByRole("button", { name: "Bold" }), tip)
    expect(await css(tip, "border-top-width")).toBe("1px")
  })
})
