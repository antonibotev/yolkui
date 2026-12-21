import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, hydrated, resolveColor } from "./helpers"

// Rating in a real browser, what jsdom cannot do or measure: the stars' sizes and
// colours, a real mouse previewing a score, a press on either half of a star, a finger,
// the outline round a whole star, a form's required message, RTL, forced colors and
// 320px. The rest of its list is in tests/rating.test.tsx.

const sink = "/fixtures/rating/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!
const fills = (rating: Locator) =>
  rating.locator("[data-slot=rating-item]").evaluateAll((stars) => stars.map((star) => Number((star as HTMLElement).style.getPropertyValue("--rating-fill"))))

async function openIn(page: Page, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

test.describe("Rating", () => {
  test("draws stars 16, 20 and 24px, 2 apart, each size with the stroke that keeps its line", async ({ page }) => {
    await openIn(page)
    const expected = [
      ["Small rating", 16, "2.25px"],
      ["Default rating", 20, "1.8px"],
      ["Large rating", 24, "2px"],
    ] as const
    for (const [name, size, stroke] of expected) {
      const stars = variant(page, "sizes").getByRole("radiogroup", { name }).locator("[data-slot=rating-item]")
      const first = await box(stars.nth(0))
      const second = await box(stars.nth(1))
      expect([first.width, first.height], name).toEqual([size, size])
      expect(Math.round(second.x - (first.x + first.width)), name).toBe(2)
      expect(await css(stars.nth(0).locator("svg").first(), "stroke-width"), name).toBe(stroke)
    }
  })

  test("outlines an empty star in --input and fills a chosen one in --foreground, in both themes", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openIn(page, theme)
      const stars = variant(page, "sizes").getByRole("radiogroup", { name: "Default rating" }).locator("[data-slot=rating-item]")
      const empty = stars.nth(4).locator("svg").first()
      expect(await css(empty, "stroke"), theme).toBe(await resolveColor(page, "var(--input)"))
      expect(await css(empty, "fill"), theme).toBe("none")
      const filled = stars.nth(0).locator("svg").last()
      expect(await css(filled, "fill"), theme).toBe(await resolveColor(page, "var(--foreground)"))
    }
  })

  test("shows the score under a real mouse and the chosen one again when it leaves; a press chooses", async ({ page, isMobile }) => {
    test.skip(isMobile, "a finger previews nothing")
    await openIn(page)
    const rating = variant(page, "deselectable").getByRole("radiogroup")
    await rating.scrollIntoViewIfNeeded()
    // Four are chosen; the pointer over the second shows two, and four again when it leaves.
    expect(await fills(rating)).toEqual([1, 1, 1, 1, 0])
    const second = await box(rating.locator("[data-slot=rating-item]").nth(1))
    await page.mouse.move(second.x + second.width / 2, second.y + second.height / 2, { steps: 3 })
    await expect.poll(() => fills(rating)).toEqual([1, 1, 0, 0, 0])
    await page.mouse.move(2, 2)
    await expect.poll(() => fills(rating)).toEqual([1, 1, 1, 1, 0])
    const fourth = await box(rating.locator("[data-slot=rating-item]").nth(4))
    await page.mouse.click(fourth.x + fourth.width / 2, fourth.y + fourth.height / 2)
    await expect(rating.getByRole("radio", { name: "5 stars" })).toBeChecked()
    await page.mouse.move(2, 2)
    await expect.poll(() => fills(rating)).toEqual([1, 1, 1, 1, 1])
  })

  test("takes a tap on a star at once, with no preview first", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the phone profile")
    await openIn(page)
    const rating = variant(page, "demo").getByRole("radiogroup")
    await rating.locator("[data-slot=rating-item]").nth(2).tap()
    await expect(rating.getByRole("radio", { name: "3 stars" })).toBeChecked()
    expect(await fills(rating)).toEqual([1, 1, 1, 0, 0])
  })

  test("chooses a half with a press on a star's first half and the whole with one on its second", async ({ page }) => {
    await openIn(page)
    const rating = variant(page, "half").getByRole("radiogroup")
    const fourth = await box(rating.locator("[data-slot=rating-item]").nth(3))
    await page.mouse.click(fourth.x + fourth.width * 0.25, fourth.y + fourth.height / 2)
    await expect(rating.getByRole("radio", { name: "3.5 stars" })).toBeChecked()
    await page.mouse.move(2, 2)
    await expect.poll(() => fills(rating)).toEqual([1, 1, 1, 0.5, 0])
    await expect(rating.locator("[data-slot=rating-item]").nth(3)).toHaveAttribute("data-partial", "")
    await page.mouse.click(fourth.x + fourth.width * 0.75, fourth.y + fourth.height / 2)
    await expect(rating.getByRole("radio", { name: "4 stars" })).toBeChecked()
  })

  test("clears the score on a press of the chosen star when deselectable", async ({ page }) => {
    await openIn(page)
    const rating = variant(page, "deselectable").getByRole("radiogroup")
    await expect(rating.getByRole("radio", { name: "4 stars" })).toBeChecked()
    const fourth = await box(rating.locator("[data-slot=rating-item]").nth(3))
    await page.mouse.click(fourth.x + fourth.width / 2, fourth.y + fourth.height / 2)
    await expect(rating.getByRole("radio", { checked: true })).toHaveCount(0)
    // Still under the pointer, the cleared star does not look chosen again.
    expect(await fills(rating)).toEqual([0, 0, 0, 0, 0])
  })

  test("draws a read-only score as one image, the last star filled by its fraction", async ({ page }) => {
    await openIn(page)
    const image = variant(page, "read only").getByRole("img", { name: "Rated 4.2 out of 5" })
    await expect(image).toBeVisible()
    await expect(image.getByRole("radio")).toHaveCount(0)
    const filled = await fills(image)
    expect(filled.slice(0, 4)).toEqual([1, 1, 1, 1])
    expect(filled[4]).toBeCloseTo(0.2, 5)
  })

  test("keeps a disabled rating focusable, faded once, and never changes it", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    await openIn(page)
    const rating = variant(page, "disabled").getByRole("radiogroup")
    await expect(rating).toHaveAttribute("aria-disabled", "true")
    expect(await css(rating, "opacity")).toBe("0.6")
    const fifth = await box(rating.locator("[data-slot=rating-item]").nth(4))
    await page.mouse.click(fifth.x + fifth.width / 2, fifth.y + fifth.height / 2)
    await expect(rating.getByRole("radio", { name: "3 stars" })).toBeChecked()
    if (isMobile) return
    await rating.getByRole("radio", { name: "3 stars" }).focus()
    await expect(rating.getByRole("radio", { name: "3 stars" })).toBeFocused()
    await page.keyboard.press("ArrowRight")
    await expect(rating.getByRole("radio", { name: "3 stars" })).toBeChecked()
  })

  test("shows the focus outline round the whole star", async ({ page, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    await openIn(page)
    const rating = variant(page, "half").getByRole("radiogroup")
    await rating.getByRole("radio", { checked: true }).focus()
    await page.keyboard.press("ArrowRight")
    const star = rating.locator("[data-slot=rating-item]:has(:focus-visible)")
    await expect(star).toHaveCount(1)
    expect(await css(star, "outline-style")).toBe("solid")
    expect(await css(star, "outline-width")).toBe("2px")
    expect((await box(star)).width).toBe(24)
  })

  test("stops its form until there is a score, then sends the score under its name", async ({ page }) => {
    await openIn(page)
    const section = variant(page, "form")
    const rating = section.getByRole("radiogroup")
    // A press before React owns the form would send it the browser's way and load the page again.
    await hydrated(section.getByRole("button", { name: "Send review" }))
    await section.getByRole("button", { name: "Send review" }).click()
    await expect(rating.getByRole("radio", { checked: true })).toHaveCount(0)
    await expect(section).not.toContainText("Sent stay=")
    // By its role, not by a place on the screen: the stopped form may have scrolled or grown an error line.
    await rating.getByRole("radio", { name: "3 stars" }).click()
    await expect(rating.getByRole("radio", { name: "3 stars" })).toBeChecked()
    // The browser lets the form go once the score has reached its hidden field.
    const state = () =>
      section.locator("form").evaluate((form) => {
        const inputs = [...(form as HTMLFormElement).querySelectorAll("input")].map(
          (input) => `${input.type}:${input.value}:checked=${input.checked}:required=${input.required}:disabled=${input.disabled}:valid=${input.validity.valid}:message=${input.validationMessage}`,
        )
        return `valid=${(form as HTMLFormElement).checkValidity()} ${inputs.join(" | ")}`
      })
    await expect.poll(state, { timeout: 5000 }).toMatch(/^valid=true/)
    // DIAGNOSTIC
    await section.locator("form").evaluate((form) => {
      const w = window as unknown as { __log: string[] }
      w.__log = []
      for (const type of ["submit", "invalid", "click", "pointerdown", "pointerup", "mousedown", "mouseup"]) {
        form.addEventListener(type, (event) => w.__log.push(`${type}@${(event.target as HTMLElement).tagName}${(event.target as HTMLElement).getAttribute("type") ?? ""}${event.defaultPrevented ? "!" : ""}`), true)
      }
    })
    const button = section.getByRole("button", { name: "Send review" })
    await button.click()
    await page.waitForTimeout(800)
    await button.click()
    await page.waitForTimeout(800)
    const seen = await page.evaluate(() => {
      const w = window as unknown as { __log: string[] }
      const form = document.querySelector('section[data-variant="form"] form') as HTMLFormElement
      const b = form.querySelector("button[type=submit]") as HTMLButtonElement
      const r = b.getBoundingClientRect()
      const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) as HTMLElement | null
      return `log=[${w.__log.join(",")}] valid=${form.checkValidity()} novalidate=${form.noValidate} buttonDisabled=${b.disabled} aria=${b.getAttribute("aria-disabled")} hit=${top?.tagName}.${top?.getAttribute("data-slot")} text=${(form.parentElement?.textContent ?? "").slice(-30)}`
    })
    expect(seen).toBe("DIAGNOSTIC")
  })

  test("in RTL fills from the right and Arrow Left raises the score", async ({ page, isMobile }) => {
    await openIn(page)
    const rating = variant(page, "rtl").getByRole("radiogroup")
    const stars = rating.locator("[data-slot=rating-item]")
    expect((await box(stars.nth(0))).x).toBeGreaterThan((await box(stars.nth(1))).x)
    if (isMobile) return
    const total = async () => (await fills(rating)).reduce((sum, fill) => sum + fill, 0)
    const before = await total()
    await rating.getByRole("radio", { checked: true }).focus()
    await page.keyboard.press("ArrowLeft")
    await expect.poll(total).toBeGreaterThan(before)
    await page.keyboard.press("ArrowRight")
    await expect.poll(total).toBe(before)
  })

  test("draws the stars in system colours under forced colors", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium emulates forced colors")
    await page.emulateMedia({ forcedColors: "active" })
    await openIn(page)
    const stars = variant(page, "sizes").getByRole("radiogroup", { name: "Default rating" }).locator("[data-slot=rating-item]")
    const empty = await css(stars.nth(4).locator("svg").first(), "stroke")
    const filled = await css(stars.nth(0).locator("svg").last(), "fill")
    expect(empty).not.toBe("rgba(0, 0, 0, 0)")
    expect(filled).not.toBe("none")
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openIn(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})
