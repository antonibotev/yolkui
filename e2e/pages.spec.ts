import { expect, test, type Page } from "@playwright/test"

// Every component page of the docs, the same checks on each: no horizontal scroll
// at 320px, no errors in the console, and a visible focus outline on every stop
// Tab reaches inside the examples (light, dark, and forced colors in Chromium).

async function componentPages(page: Page) {
  await page.goto("/docs/components")
  const hrefs = await page.locator('main a[href^="/docs/components/"]').evaluateAll((links) =>
    [...new Set(links.map((a) => a.getAttribute("href")!))],
  )
  return hrefs.sort()
}

let pages: string[] = []
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage()
  pages = await componentPages(page)
  await page.close()
  expect(pages.length).toBeGreaterThanOrEqual(36)
})

// Errors a page logs on purpose, each with its reason.
const expectedErrors = [
  // Avatar's fallback example loads a photo that does not exist, to show the initials.
  { page: "/docs/components/avatar", error: /status of 404/ },
]

// WebKit logs a prefetch of a link's page as failed when the test leaves the page
// before it ends. Nothing on the page is wrong: leaving the page ends the request.
const droppedPrefetch = /[?&]_rsc=\S+ due to access control checks/

/** Opens a page in a theme set before the first paint, collecting console errors. */
async function visit(page: Page, href: string, theme: "light" | "dark" = "light") {
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error" && !droppedPrefetch.test(message.text())) errors.push(message.text())
  })
  page.on("pageerror", (error) => {
    if (!droppedPrefetch.test(error.message)) errors.push(error.message)
  })
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(href)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
  return errors
}

test("the home page fits 320px, logs no errors, keeps its heading levels and leads into the docs", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  const errors = await visit(page, "/")
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  expect(errors).toEqual([])
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Accessible React components you own.")
  const levels = await page.locator("main h1, main h2, main h3, main h4, main h5, main h6, footer h2").evaluateAll((headings) =>
    headings.map((heading) => Number(heading.tagName[1])),
  )
  levels.forEach((level, i) => expect(level - (levels[i - 1] ?? 0), `heading ${i} skips a level`).toBeLessThanOrEqual(1))
  await page.getByRole("main").getByRole("link", { name: "Installation", exact: true }).click()
  await expect(page).toHaveURL(/\/docs\/installation$/)
})

test("every component page fits 320px and logs no errors", async ({ page }) => {
  test.setTimeout(600_000)
  await page.setViewportSize({ width: 320, height: 800 })
  const problems: string[] = []
  for (const href of pages) {
    const errors = await visit(page, href)
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    if (width > 320) problems.push(`${href}: page is ${width}px wide`)
    for (const error of errors) {
      if (expectedErrors.some((known) => known.page === href && known.error.test(error))) continue
      problems.push(`${href}: ${error.slice(0, 200)}`)
    }
  }
  expect(problems).toEqual([])
})

/**
 * Tabs from the first example to past the last and reports every stop inside an
 * example that shows no outline on itself or on the box that draws its focus (an
 * InputGroup, a Slider's thumb wrapper): within three ancestors. A stop that holds
 * more than its own row (a Tree's item holds its whole branch) draws it on that row,
 * a direct child.
 */
async function unfocusedStops(page: Page) {
  const previews = page.locator("[data-preview]")
  if ((await previews.count()) === 0) return { missing: [], checked: 0 }
  await previews.first().evaluate((el) => {
    const start = document.createElement("button")
    start.dataset.tabStart = ""
    el.before(start)
    start.focus()
    start.remove()
  })
  const missing: string[] = []
  let checked = 0
  for (let step = 0; step < 400; step++) {
    await page.keyboard.press("Tab")
    const stop = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null
      if (!el || el === document.body) return { done: true }
      const previews = [...document.querySelectorAll("[data-preview]")]
      const last = previews.at(-1)!
      if (!el.closest("[data-preview]")) {
        // Past the last example: done. Between examples (a Preview/Code tab): keep going.
        const after = last.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING
        return { done: !!after, skip: true }
      }
      let box: Element | null = el
      for (let depth = 0; box && depth < 4; depth++, box = box.parentElement) {
        // The outline may sit on a pseudo-element, as Accordion's, which reaches past the heading.
        for (const pseudo of [null, "::after", "::before"]) {
          const style = getComputedStyle(box, pseudo)
          if (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2) return { ok: true, checked: true }
        }
      }
      for (const row of el.children) {
        const style = getComputedStyle(row)
        if (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2) return { ok: true, checked: true }
      }
      const name = el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 40) ?? ""
      return { checked: true, miss: `${el.tagName.toLowerCase()}${el.getAttribute("role") ? `[role=${el.getAttribute("role")}]` : ""} "${name}"` }
    })
    if (stop.done) break
    if (stop.checked) checked++
    if (stop.miss) missing.push(stop.miss)
  }
  return { missing, checked }
}

for (const mode of ["light", "dark", "forced colors"] as const) {
  test(`every stop in every example shows its focus · ${mode}`, async ({ page, browserName, isMobile }) => {
    test.skip(isMobile, "no Tab on a phone")
    test.skip(mode === "forced colors" && browserName !== "chromium", "forced colors emulation is Chromium only")
    test.setTimeout(600_000)
    if (mode === "forced colors") await page.emulateMedia({ forcedColors: "active" })
    const problems: string[] = []
    let checked = 0
    for (const href of pages) {
      await visit(page, href, mode === "dark" ? "dark" : "light")
      const stops = await unfocusedStops(page)
      checked += stops.checked
      for (const miss of stops.missing) problems.push(`${href}: ${miss}`)
    }
    test.info().annotations.push({ type: "stops", description: String(checked) })
    expect(checked, "Tab reached no example").toBeGreaterThan(500)
    expect(problems).toEqual([])
  })
}
