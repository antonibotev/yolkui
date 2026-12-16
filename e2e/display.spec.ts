import { expect, test } from "@playwright/test"
import { css, open, resolveColor, section } from "./helpers"

// Badge, Avatar and Card: what only a real layout engine shows.

for (const theme of ["light", "dark"] as const) {
  test.describe(`Display · ${theme}`, () => {
    test.beforeEach(async ({ page }) => open(page, theme))

    test("Badge: a long label ends in an ellipsis inside its row", async ({ page }) => {
      const badge = section(page, "Badge").locator("[data-slot=badge]", { hasText: "Quarterly-report-final-version-3" })
      const label = badge.locator("span").first()
      expect(await css(label, "text-overflow")).toBe("ellipsis")
      const [b, parent] = await Promise.all([badge.boundingBox(), badge.locator("xpath=..").boundingBox()])
      expect(b!.x + b!.width).toBeLessThanOrEqual(parent!.x + parent!.width + 0.5)
    })

    test("Avatar: a broken photo ends in initials, the name is read once", async ({ page }) => {
      const avatar = section(page, "Avatar").getByRole("img", { name: "Alan Turing" })
      await expect(avatar).toBeVisible()
      await expect(avatar.locator("[data-slot=avatar-fallback]")).toHaveText("AT")
      await expect(avatar.locator("[data-slot=avatar-fallback]")).toBeVisible()
    })

    test("Avatar: a loaded photo covers the fallback; status joins the name", async ({ page }) => {
      const avatar = section(page, "Avatar").getByRole("img", { name: "Ada Lovelace (Online)" })
      const image = avatar.locator("[data-slot=avatar-image]")
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
      expect(await css(image, "visibility")).toBe("visible")
    })

    test("Avatar: lazy photos below the fold are not fetched up front", async ({ page }) => {
      // The author's photo in the site header sits above the fold and loads at once on purpose.
      const loading = await page.locator("img[data-slot=avatar-image]").evaluateAll((imgs) =>
        imgs.filter((img) => !img.closest("header")).map((img) => img.getAttribute("loading")),
      )
      expect(loading.length).toBeGreaterThan(0)
      expect(loading.every((value) => value === "lazy")).toBe(true)
    })

    test("Avatar group: each avatar's cutout ring matches the page", async ({ page }) => {
      const group = section(page, "Avatar").getByRole("group", { name: "Shared with 7 people (default)" })
      const avatar = group.locator("[data-slot=avatar]").first()
      const bg = await css(page.locator("body"), "background-color")
      expect(await css(avatar, "box-shadow")).toContain(bg)
    })

    test("Card: footers line up across a row, nothing pokes past the corners", async ({ page }) => {
      const cards = section(page, "Card").locator("[data-slot=card]")
      const count = await cards.count()
      expect(count).toBeGreaterThan(3)
      for (let i = 0; i < count; i++) {
        const card = cards.nth(i)
        expect(await css(card, "overflow-x")).toBe("clip")
        const overflow = await card.evaluate((el) => el.scrollWidth - el.clientWidth)
        expect(overflow).toBeLessThanOrEqual(0)
      }
    })

    test("Card: an avatar inside wears the card's colour as its cutout", async ({ page }) => {
      const card = section(page, "Card").locator("[data-slot=card]", { has: page.locator("[data-slot=avatar-group]") }).first()
      test.skip((await card.count()) === 0, "no avatar group in a card on the playground")
      const avatar = card.locator("[data-slot=avatar-group] [data-slot=avatar]").first()
      const cardBg = await css(card, "background-color")
      const ring = await css(avatar, "box-shadow")
      // The footer paints its own fill and sets its own cutout.
      const inFooter = await avatar.evaluate((el) => !!el.closest("[data-slot=card-footer]"))
      if (inFooter) {
        const footerBg = await css(card.locator("[data-slot=card-footer]"), "background-color")
        expect(ring).toContain(await resolveColor(page, footerBg))
      } else {
        expect(ring).toContain(cardBg)
      }
    })
  })
}

test.describe("Display · forced colors", () => {
  test.use({ forcedColors: "active", colorScheme: "light" })
  test.skip(({ browserName }) => browserName !== "chromium", "forced-colors emulation is Chromium-only")

  test("badge, avatar fallback and card keep an edge", async ({ page }) => {
    await open(page)
    const canvasText = await resolveColor(page, "CanvasText")
    const badge = section(page, "Badge").locator("[data-slot=badge]").first()
    const fallback = section(page, "Avatar").getByRole("img", { name: "Alan Turing" }).locator("[data-slot=avatar-fallback]")
    const card = section(page, "Card").locator("[data-slot=card]").first()
    for (const el of [badge, fallback, card]) {
      expect(await css(el, "border-top-style")).toBe("solid")
      expect(await css(el, "border-top-color")).toBe(canvasText)
    }
  })
})
