import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, resolveColor } from "./helpers"

// Token Input in a real browser, what jsdom cannot do or measure: the field and its
// tokens, the field growing as tokens wrap, typing, a real paste, the keys between the
// text and the tokens, the status a reader hears, a form, RTL, forced colors and a
// phone. The rest of its list is in tests/token-input.test.tsx.

const sink = "/fixtures/token-input/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const frame = (page: Page, name: string) => variant(page, name).locator("[data-slot=token-input]").first()
const tokens = (root: Locator) => root.locator("[data-slot=token-input-token]")
const input = (root: Locator) => root.locator("[data-slot=token-input-input]")
const texts = async (root: Locator) => (await tokens(root).allInnerTexts()).map((text) => text.trim())

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
  // The field takes text only once React owns it.
  await expect.poll(() => input(frame(page, "demo")).evaluate((el) => Object.keys(el).some((key) => key.startsWith("__reactProps$")))).toBe(true)
}

test.describe("Token Input", () => {
  test("draws a field 36 tall rounded 8 with tokens 24 tall rounded 4 inside it, in both themes", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openIn(page, theme)
      const root = frame(page, "demo")
      expect((await box(root)).height).toBe(36)
      expect(await css(root, "border-top-left-radius")).toBe("8px")
      const token = tokens(root).first()
      expect((await box(token)).height).toBe(24)
      expect(await css(token, "border-top-left-radius")).toBe("4px")
      expect(await css(token, "background-color")).toBe(await resolveColor(page, "var(--secondary)"))
      expect(await css(token, "font-size")).toBe("12px")
      const remove = token.getByRole("button")
      await expect(remove).toHaveAccessibleName("Remove design")
      await expect(remove).toHaveAttribute("tabindex", "-1")
    }
  })

  test("has four heights, 28, 32, 36 and 40, and grows when its tokens wrap", async ({ page }) => {
    await openIn(page)
    const heights: number[] = []
    for (const root of await variant(page, "sizes").locator("[data-slot=token-input]").all()) heights.push((await box(root)).height)
    expect(heights.sort((a, b) => a - b)).toEqual([28, 32, 36, 40])
    await page.setViewportSize({ width: 360, height: 700 })
    const root = frame(page, "demo")
    const before = (await box(root)).height
    await input(root).click()
    for (const word of ["typography", "accessibility", "components", "documentation"]) {
      await input(root).pressSequentially(word)
      await page.keyboard.press("Enter")
    }
    expect((await box(root)).height).toBeGreaterThan(before)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  })

  test("turns the text into a token on Enter and on a comma, and keeps a duplicate in the field", async ({ page }) => {
    await openIn(page)
    const root = frame(page, "demo")
    await input(root).click()
    await input(root).pressSequentially("tailwind")
    await page.keyboard.press("Enter")
    expect(await texts(root)).toEqual(["design", "react", "tailwind"])
    await expect(input(root)).toHaveValue("")
    await input(root).pressSequentially("css,")
    expect(await texts(root)).toEqual(["design", "react", "tailwind", "css"])
    await input(root).pressSequentially("react")
    await page.keyboard.press("Enter")
    expect((await texts(root)).length).toBe(4)
    await expect(input(root)).toHaveValue("react")
    await expect(root.locator("[data-slot=token-input-status]")).toHaveText(/css added/i)
  })

  test("adds every piece of a real paste that holds commas", async ({ page, browserName, context, isMobile }) => {
    test.skip(browserName !== "chromium" || isMobile, "clipboard permissions are desktop Chromium's")
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await openIn(page)
    const root = frame(page, "demo")
    await page.evaluate(() => navigator.clipboard.writeText("vue, svelte\nsolid"))
    await input(root).click()
    await page.keyboard.press("ControlOrMeta+v")
    await expect.poll(() => texts(root)).toEqual(["design", "react", "vue", "svelte", "solid"])
  })

  test("reaches the tokens from the start of the text with Backspace or Arrow Left, and removes one with Backspace", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await openIn(page)
    const root = frame(page, "demo")
    await input(root).focus()
    await page.keyboard.press("Backspace")
    const last = tokens(root).last().getByRole("button")
    await expect(last).toBeFocused()
    expect(await texts(root)).toEqual(["design", "react"])
    await page.keyboard.press("ArrowLeft")
    await expect(tokens(root).first().getByRole("button")).toBeFocused()
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("ArrowRight")
    await expect(input(root)).toBeFocused()
    await page.keyboard.press("ArrowLeft")
    await page.keyboard.press("Backspace")
    expect(await texts(root)).toEqual(["design"])
    await expect(root.locator("[data-slot=token-input-status]")).toHaveText(/react removed/i)
    // Focus stays in the field's group, never on the page.
    expect(await root.evaluate((el) => el.contains(document.activeElement))).toBe(true)
  })

  test("removes a token on a press of its ×", async ({ page }) => {
    await openIn(page)
    const root = frame(page, "demo")
    await tokens(root).first().getByRole("button").click()
    expect(await texts(root)).toEqual(["react"])
  })

  test("stops at max, and takes only what validate lets in", { tag: "@enhancement" }, async ({ page }) => {
    await openIn(page)
    const limited = frame(page, "max")
    const start = (await texts(limited)).length
    await input(limited).click()
    for (const word of ["one", "two", "three"]) {
      await input(limited).pressSequentially(word)
      await page.keyboard.press("Enter")
    }
    expect((await texts(limited)).length).toBe(3)
    expect(start).toBeLessThanOrEqual(3)
    const emails = frame(page, "validate")
    const before = (await texts(emails)).length
    await input(emails).click()
    await input(emails).pressSequentially("not an email")
    await page.keyboard.press("Enter")
    expect((await texts(emails)).length).toBe(before)
    await input(emails).fill("ada@example.com")
    await page.keyboard.press("Enter")
    expect(await texts(emails)).toContain("ada@example.com")
  })

  test("is natively disabled, with no way to remove a token", async ({ page }) => {
    await openIn(page)
    const root = frame(page, "disabled")
    await expect(input(root)).toBeDisabled()
    await expect(root.getByRole("button")).toHaveCount(0)
    expect((await texts(root)).length).toBeGreaterThan(0)
  })

  test("sends one value a token under its name", async ({ page }) => {
    await openIn(page)
    const hidden = variant(page, "form").locator('input[type=hidden][name="skills"]')
    expect(await hidden.evaluateAll((nodes) => nodes.map((node) => (node as HTMLInputElement).value))).toEqual(["TypeScript", "CSS"])
  })

  test("in RTL runs the tokens from the right, the × at each token's left", async ({ page }) => {
    await openIn(page)
    const root = frame(page, "rtl")
    const first = await box(tokens(root).nth(0))
    const second = await box(tokens(root).nth(1))
    expect(first.x).toBeGreaterThan(second.x)
    const remove = await box(tokens(root).nth(0).getByRole("button"))
    expect(Math.round(remove.x)).toBe(Math.round(first.x))
  })

  test("keeps the field's and each token's edge under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const root = frame(page, "demo")
    expect(await css(root, "border-top-width")).toBe("1px")
    expect(await css(tokens(root).first(), "border-top-width")).toBe("1px")
  })

  test("at 320px nothing scrolls sideways and the text in the field is 16px on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    expect(parseFloat(await css(input(frame(page, "demo")), "font-size"))).toBeGreaterThanOrEqual(16)
  })
})
