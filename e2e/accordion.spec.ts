import { expect, test, type Page } from "@playwright/test"
import { css, hydrated, resolveColor } from "./helpers"

// Accordion in a real browser: what jsdom cannot do (find in page, a link into a
// closed section, focus as the browser moves it) or measure (sizes, colours under
// the pointer, motion, forced colors). The rest of its list is in tests/accordion.test.tsx.

const docs = "/docs/components/accordion"
const heading = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).first()

test.describe("Accordion · mounting", { tag: "@enhancement" }, () => {
  test("the browser's find in page opens a section closed until found, at once with no slide", async ({ page, browserName }) => {
    test.skip(browserName === "firefox", "Firefox has no hidden=until-found yet; the section stays closed")
    // Playwright cannot press the browser's Cmd+F, and window.find does not reveal. A text
    // fragment goes through the same reveal (beforematch) as find in page.
    await page.goto("/fixtures/accordion#:~:text=refund%20window%20is%20thirty")
    const returns = heading(page, "Returns")
    await expect(returns).toHaveAttribute("aria-expanded", "true")
    await expect(page.getByText("The refund window is thirty days.")).toBeVisible()
    // At once, with no slide: already its full height.
    const panel = page.locator("[data-slot=accordion-content]", { hasText: "refund window" })
    expect(await panel.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThan(10)
  })

  test("following a link into a closed section opens it", async ({ page, browserName }) => {
    test.skip(browserName === "firefox", "Firefox has no hidden=until-found yet")
    await page.goto("/fixtures/accordion")
    await page.getByRole("link", { name: "Jump to the refund window" }).click()
    await expect(heading(page, "Returns")).toHaveAttribute("aria-expanded", "true")
    await expect(page.getByText("The refund window is thirty days.")).toBeInViewport()
  })
})

test.describe("Accordion · focus", () => {
  for (const motion of ["no-preference", "reduce"] as const) {
    test(`closing a section that holds focus moves focus to its heading · motion ${motion}`, { tag: "@enhancement" }, async ({ page, isMobile }) => {
      test.skip(isMobile, "keyboard focus")
      await page.emulateMedia({ reducedMotion: motion })
      await page.goto("/fixtures/accordion")
      await page.getByRole("button", { name: "Done" }).focus()
      await page.keyboard.press("Enter")
      await expect(heading(page, "Settings")).toHaveAttribute("aria-expanded", "false")
      await expect(heading(page, "Settings")).toBeFocused()
    })
  }

  test("never loses a key pressed in quick succession", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    await page.goto(docs)
    const shipping = heading(page, "How long does shipping take?")
    await shipping.focus()
    await expect(shipping).toHaveAttribute("aria-expanded", "true")
    await page.keyboard.press("Enter", { delay: 0 })
    await page.keyboard.press("Enter", { delay: 0 })
    await page.keyboard.press("Enter", { delay: 0 })
    await expect(shipping).toHaveAttribute("aria-expanded", "false")
  })

  test("a heading's focus outline is 2px and shows at once", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    await page.goto(docs)
    const shipping = heading(page, "How long does shipping take?")
    await shipping.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(shipping).toBeFocused()
    // Drawn on ::after, 12px past the heading on each side, 2px off it.
    const ring = await shipping.evaluate((el) => {
      const s = getComputedStyle(el, "::after")
      const r = el.getBoundingClientRect()
      return { style: s.outlineStyle, width: s.outlineWidth, offset: s.outlineOffset, left: s.left, right: s.right, top: s.top, bottom: s.bottom, height: r.height }
    })
    expect(ring).toMatchObject({ style: "solid", width: "2px", offset: "2px", left: "-12px", right: "-12px", top: "0px", bottom: "0px" })
  })
})

test.describe("Accordion · look", () => {
  test.beforeEach(async ({ page }) => page.goto(docs))

  test("a heading is 44 high, 14/500, its section's text where its own starts", async ({ page }) => {
    const shipping = heading(page, "How long does shipping take?")
    const box = (await shipping.boundingBox())!
    expect(box.height).toBe(44)
    expect(await css(shipping, "font-size")).toBe("14px")
    expect(await css(shipping, "font-weight")).toBe("500")
    const text = page.getByText("Orders leave our warehouse").first()
    expect(Math.round((await text.boundingBox())!.x)).toBe(Math.round(box.x))
  })

  test("a closed heading is faded at rest and full under the pointer, chevron with it; an open one is full", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on touch")
    const foreground = await resolveColor(page, "var(--foreground)")
    const returns = heading(page, "What is your return policy?")
    const chevron = returns.locator("[data-slot=accordion-trigger-icon]")
    const restText = await css(returns, "color")
    const restChevron = await css(chevron, "color")
    expect(restText).not.toBe(foreground)
    await returns.hover()
    expect(await css(returns, "color")).toBe(foreground)
    expect(await css(chevron, "color")).toBe(foreground)
    expect(await css(chevron, "color")).not.toBe(restChevron)
    expect(await css(heading(page, "How long does shipping take?"), "color")).toBe(foreground)
  })

  test("the chevron turns up while its section is open", async ({ page }) => {
    const open = heading(page, "How long does shipping take?").locator("[data-slot=accordion-trigger-icon]")
    const closed = heading(page, "What is your return policy?").locator("[data-slot=accordion-trigger-icon]")
    await expect.poll(() => css(open, "rotate")).toMatch(/180deg/)
    expect(await css(closed, "rotate")).toMatch(/^(none|0deg)$/)
  })

  test("a section slides open over about 150ms, and at once when reduced motion is asked for", async ({ page, isMobile, browserName }) => {
    test.skip(isMobile, "measured with the pointer")
    // Measured on GitHub's runner: headless WebKit on Linux drew no frame in
    // two seconds after the click, so the panel stayed at height 0 with its 150ms
    // transition set and motion not reduced. WebKit on a Mac slides; this checks it there.
    test.skip(browserName === "webkit" && process.platform === "linux", "headless WebKit on Linux draws no frames here")
    const returns = heading(page, "What is your return policy?")
    const panelOf = () => page.locator("[data-slot=accordion-content]", { hasText: "Send anything back" })
    // Motion asked for outright, so the machine's own setting never decides.
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await hydrated(returns)
    // The browser's own event as the height transition starts, listened for from
    // before the click: sampled frames missed the slide on a slow runner, which drew
    // too few of them in 150ms to catch a height between 0 and full.
    const { slide, seen } = await returns.evaluate(
      (button) =>
        new Promise<{ slide: { duration: string } | null; seen: unknown }>((resolve) => {
          // What the browser did, said when no slide is caught.
          const events: string[] = []
          const panel = () => document.getElementById(button.getAttribute("aria-controls") ?? "")
          const seen = () => {
            const p = panel()
            return {
              events,
              reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
              transition: p && `${getComputedStyle(p).transitionProperty} ${getComputedStyle(p).transitionDuration}`,
              animations: p?.getAnimations().map((a) => a.constructor.name),
              height: p?.getBoundingClientRect().height,
            }
          }
          const log = (event: TransitionEvent) => events.push(`${event.type} ${event.propertyName} ${(event.target as HTMLElement).dataset.slot}`)
          document.addEventListener("transitionstart", log)
          const onRun = (event: TransitionEvent) => {
            log(event)
            const p = event.target as HTMLElement
            if (event.propertyName !== "height" || p.id !== button.getAttribute("aria-controls")) return
            document.removeEventListener("transitionrun", onRun)
            resolve({ slide: { duration: getComputedStyle(p).transitionDuration }, seen: null })
          }
          document.addEventListener("transitionrun", onRun)
          ;(button as HTMLElement).click()
          requestAnimationFrame(() => events.push(`frame: ${JSON.stringify(seen())}`))
          setTimeout(() => resolve({ slide: null, seen: seen() }), 2000)
        }),
    )
    expect(slide, JSON.stringify(seen)).not.toBeNull()
    expect(slide!.duration).toBe("0.15s")
    // Read once the slide has finished.
    await expect.poll(async () => (await panelOf().boundingBox())!.height).toBeGreaterThan(10)
    await page.emulateMedia({ reducedMotion: "reduce" })
    expect(await css(panelOf(), "transition-property")).toBe("none")
    expect(await css(returns.locator("[data-slot=accordion-trigger-icon]"), "transition-property")).toBe("none")
  })

  test("a disabled heading fades to 60%, shows not-allowed and does not change under the pointer", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on touch")
    const sso = heading(page, "Single sign-on")
    expect(await css(sso, "opacity")).toBe("0.6")
    expect(await css(sso, "cursor")).toBe("not-allowed")
    const rest = await css(sso, "color")
    await sso.hover()
    expect(await css(sso, "color")).toBe(rest)
    await expect(page.getByRole("tooltip")).toHaveText("Available on the Business plan")
  })

  test("in forced colors a disabled heading is GrayText at full strength and the chevron CanvasText", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    const gray = await resolveColor(page, "GrayText")
    const canvasText = await resolveColor(page, "CanvasText")
    const sso = heading(page, "Single sign-on")
    expect(await css(sso, "color")).toBe(gray)
    expect(await css(sso, "opacity")).toBe("1")
    expect(await css(heading(page, "How long does shipping take?").locator("[data-slot=accordion-trigger-icon]"), "color")).toBe(canvasText)
  })

  test("right to left puts the chevron at the start side's opposite end, the text on the right", async ({ page }) => {
    const rtl = page.locator("[dir=rtl] [data-slot=accordion-trigger]").first()
    const [b, icon] = [(await rtl.boundingBox())!, (await rtl.locator("[data-slot=accordion-trigger-icon]").boundingBox())!]
    expect(Math.round(icon.x)).toBe(Math.round(b.x))
    expect(await css(rtl, "text-align")).toBe("start")
  })

  test("at 320px a heading wraps inside the page", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(docs)
    const shipping = heading(page, "How long does shipping take?")
    const box = (await shipping.boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(320)
  })
})
