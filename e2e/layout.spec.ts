import { expect, test } from "@playwright/test"
import { open, section } from "./helpers"

// The whole playground at phone width and in right to left.

test("no horizontal scroll at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await open(page)
  const wide = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth
    // Skip anything a clipping or scrolling ancestor already holds (a card, a toolbar's scroller).
    const clipped = (el: Element) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        if (getComputedStyle(p).overflowX !== "visible") return true
      }
      return false
    }
    return [...document.querySelectorAll("body *")]
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.right > vw + 1 && !clipped(el)
      })
      .slice(0, 5)
      .map((el) => `${el.tagName.toLowerCase()}.${el.className.toString().slice(0, 60)} → ${Math.round(el.getBoundingClientRect().right)}px`)
  })
  expect(wide).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test("the theme is applied before the first paint", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("theme", "dark")
    // Record the theme the moment <body> exists, before React hydrates.
    new MutationObserver((_, obs) => {
      if (document.body) {
        ;(window as unknown as { firstTheme: string }).firstTheme = document.documentElement.dataset.theme!
        obs.disconnect()
      }
    }).observe(document, { childList: true, subtree: true })
  })
  await page.goto("/playground")
  expect(await page.evaluate(() => (window as unknown as { firstTheme: string }).firstTheme)).toBe("dark")
})

test("right to left: the icon side's padding follows the start", async ({ page }) => {
  await open(page)
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"))
  const button = section(page, "Button")
    .locator("div.flex", { has: page.getByText("default · 36", { exact: true }) })
    .getByRole("button")
    .nth(1) // leading icon
  const icon = await button.locator("svg").first().boundingBox()
  const box = await button.boundingBox()
  // In RTL the leading icon sits at the right edge, 12px in.
  expect(Math.round(box!.x + box!.width - (icon!.x + icon!.width))).toBe(12)
})
