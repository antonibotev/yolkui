import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, open, resolveColor, section } from "./helpers"

// Tabs: what only a real layout engine shows — tabs that hug their labels, a list
// given a width growing them by equal shares, the sliding indicator, the panel
// switching at once, the focus outline, RTL, forced colors and reduced motion.

function tablist(page: Page, name: string) {
  return section(page, "Tabs").getByRole("tablist", { name, exact: true })
}

/** The sliding surface sits exactly on the selected tab (1px for rounding). */
async function expectIndicatorOnSelected(list: Locator) {
  const indicator = list.locator("[data-slot=tabs-indicator]")
  await expect(indicator).toBeVisible()
  await expect
    .poll(async () => {
      const [i, t] = await Promise.all([indicator.boundingBox(), list.locator("[aria-selected=true]").boundingBox()])
      return Math.max(Math.abs(i!.x - t!.x), Math.abs(i!.width - t!.width))
    })
    .toBeLessThanOrEqual(1)
}

/** A tab's width minus the width of its label: the padding, the same for every tab. */
async function chrome(tab: Locator) {
  const [box, label] = await Promise.all([tab.boundingBox(), tab.locator("span").first().boundingBox()])
  return box!.width - label!.width
}

for (const theme of ["light", "dark"] as const) {
  test.describe(`Tabs · ${theme}`, () => {
    test.beforeEach(async ({ page }) => open(page, theme))

    test("heights match Button at every size", async ({ page }) => {
      for (const [size, height] of [["xs", 28], ["sm", 32], ["default", 36], ["lg", 40]] as const) {
        const box = await tablist(page, `Range, ${size}`).boundingBox()
        expect(box!.height).toBe(height)
      }
    })

    test("each tab hugs its label: the same padding, different widths", async ({ page }) => {
      const tabs = await tablist(page, "Settings").getByRole("tab").all()
      const widths = await Promise.all(tabs.map(async (t) => (await t.boundingBox())!.width))
      expect(new Set(widths.map(Math.round)).size).toBeGreaterThan(1)
      const paddings = await Promise.all(tabs.map(chrome))
      expect(Math.max(...paddings) - Math.min(...paddings)).toBeLessThanOrEqual(1)
    })

    test("a list given a width fills it, every tab growing by the same amount", async ({ page }) => {
      const list = tablist(page, "Billing period")
      const tabs = await list.getByRole("tab").all()
      const [box, ...boxes] = await Promise.all([list.boundingBox(), ...tabs.map((t) => t.boundingBox())])
      expect(Math.abs(boxes.reduce((sum, b) => sum + b!.width, 0) - box!.width)).toBeLessThanOrEqual(1)
      const paddings = await Promise.all(tabs.map(chrome))
      expect(Math.max(...paddings) - Math.min(...paddings)).toBeLessThanOrEqual(1)
      expect(Math.min(...paddings)).toBeGreaterThan(40)
    })

    test('variant="line": a 1px line on the hairline row, sliding; tabs hug and never grow', async ({ page }) => {
      const list = tablist(page, "Project")
      expect(await css(list, "box-shadow")).toMatch(/inset/)
      await list.scrollIntoViewIfNeeded()
      // How far the line is from where it belongs: 1px high, on the list's bottom row
      // (the hairline's), under the selected tab. Null while a box is not ready yet.
      const offBy = async () => {
        const [l, ind, sel] = await Promise.all([
          list.boundingBox(),
          list.locator("[data-slot=tabs-indicator]").boundingBox(),
          list.locator("[aria-selected=true]").boundingBox(),
        ])
        if (!l || !ind || !sel) return null
        // The row is checked to half a pixel: a line one pixel above the hairline (sitting
        // on it instead of over it) must fail. Position and width allow rounding.
        const row = Math.max(Math.abs(ind.height - 1), Math.abs(l.y + l.height - (ind.y + ind.height)))
        const span = Math.max(Math.abs(ind.x - sel.x), Math.abs(ind.width - sel.width))
        return row < 0.5 && span <= 1
      }
      await expect.poll(offBy).toBe(true)
      await list.getByRole("tab", { name: "Settings" }).click()
      await expect.poll(offBy).toBe(true)
      // The list spans its container, the tabs keep their label widths.
      const tabs = await list.getByRole("tab").all()
      const [box, ...boxes] = await Promise.all([list.boundingBox(), ...tabs.map((t) => t.boundingBox())])
      expect(boxes.reduce((sum, b) => sum + b!.width, 0)).toBeLessThan(box!.width - 40)
      const paddings = await Promise.all(tabs.map(chrome))
      expect(Math.max(...paddings) - Math.min(...paddings)).toBeLessThanOrEqual(1)
    })

    test('orientation="vertical": a column of equal tabs beside the panel; the selection follows ArrowDown', async ({ page, isMobile }) => {
      for (const name of ["Settings sections", "Settings sections, line"]) {
        const list = tablist(page, name)
        await list.scrollIntoViewIfNeeded()
        await expect(list).toHaveAttribute("aria-orientation", "vertical")
        const tabs = await list.getByRole("tab").all()
        const boxes = await Promise.all(tabs.map((t) => t.boundingBox()))
        // Equal widths, the column's; the size's height; stacked.
        const listBox = (await list.boundingBox())!
        for (const b of boxes) {
          expect(Math.abs(b!.width - listBox.width)).toBeLessThanOrEqual(0.5)
          expect(b!.height).toBe(36)
          expect(Math.abs(b!.x - listBox.x)).toBeLessThanOrEqual(0.5)
        }
        expect(boxes[1]!.y).toBeGreaterThan(boxes[0]!.y)
        // The panel sits beside the list, 24 to its end.
        const panelBox = (await list.locator("xpath=../..").getByRole("tabpanel").filter({ visible: true }).first().boundingBox())!
        expect(Math.round(panelBox.x - (listBox.x + listBox.width))).toBe(24)

        const indicator = list.locator("[data-slot=tabs-indicator]")
        const onSelected = async () => {
          const [i, s] = await Promise.all([indicator.boundingBox(), list.locator("[aria-selected=true]").boundingBox()])
          if (!i || !s) return null
          const width = name.endsWith("line") ? Math.abs(i.width - 1) : Math.abs(i.width - s.width)
          return Math.max(Math.abs(i.y - s.y), Math.abs(i.height - s.height), Math.abs(i.x - s.x), width) <= 0.5
        }
        await expect.poll(onSelected).toBe(true)

        if (isMobile) continue // no arrow keys on a phone
        await list.getByRole("tab", { name: "General" }).focus()
        await page.keyboard.press("ArrowDown")
        await expect(list.getByRole("tab", { name: "Notifications" })).toHaveAttribute("aria-selected", "true")
        await expect.poll(onSelected).toBe(true)
      }
    })

    test('vertical line in RTL: the hairline and the line move to the start edge, the right', async ({ page }) => {
      await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"))
      const list = tablist(page, "Settings sections, line")
      await list.scrollIntoViewIfNeeded()
      expect(await css(list, "box-shadow")).toMatch(/-1px 0px 0px 0px inset/)
      // The indicator measures again after the direction changes; wait for it rather than a moment.
      const indicator = list.locator("[data-slot=tabs-indicator]")
      await expect(indicator).toBeVisible()
      const gap = async () => {
        const [l, i] = await Promise.all([list.boundingBox(), indicator.boundingBox()])
        return l && i ? Math.abs(l.x + l.width - (i.x + i.width)) : Infinity
      }
      await expect.poll(gap).toBeLessThanOrEqual(0.5)
      expect((await indicator.boundingBox())!.width).toBe(1)
    })

    test("many tabs scroll sideways: no cut labels, a fade on the hidden edge, the selected tab kept in view", async ({ page, isMobile }) => {
      for (const name of ["Workspace sections", "Workspace sections, line"]) {
        const list = tablist(page, name)
        const scroller = list.locator("xpath=..")
        await scroller.scrollIntoViewIfNeeded()
        const state = () =>
          scroller.evaluate((e: HTMLElement) => ({
            fade: e.dataset.fade,
            scrolls: e.scrollWidth > e.clientWidth,
            cut: [...e.querySelectorAll("[role=tab] span")].some((s) => s.scrollWidth > s.clientWidth),
            scrollbar: e.offsetHeight - e.clientHeight,
          }))
        await expect.poll(state).toEqual({ fade: "right", scrolls: true, cut: false, scrollbar: 0 })
        if (name.endsWith("line")) {
          // The hairline's 5px band is left out of the fade, so it runs to the edge.
          expect(await css(scroller, "mask-size")).toMatch(/calc\(100% - 5px\)/)
        }

        if (isMobile) continue // no arrow keys on a phone
        await list.getByRole("tab", { name: "Overview" }).focus()
        for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowRight")
        const last = list.getByRole("tab", { name: "Audit log" })
        await expect(last).toHaveAttribute("aria-selected", "true")
        await expect.poll(async () => (await state()).fade).toBe("left")
        const [s, t] = await Promise.all([scroller.boundingBox(), last.boundingBox()])
        expect(t!.x + t!.width).toBeLessThanOrEqual(s!.x + s!.width + 0.5)
      }
    })

    test("an icon-only tab is square with a 16px icon", async ({ page }) => {
      const list = tablist(page, "View").getByRole("tab", { name: "List" })
      const box = await list.boundingBox()
      expect(Math.abs(box!.width - box!.height)).toBeLessThanOrEqual(0.5)
      expect((await list.locator("svg").boundingBox())!.width).toBe(16)
    })

    test("a click switches the panel and the selection slides to it", async ({ page }) => {
      const list = tablist(page, "Settings")
      await expectIndicatorOnSelected(list)
      await list.getByRole("tab", { name: "Billing" }).click()
      await expect(list.getByRole("tab", { name: "Billing" })).toHaveAttribute("aria-selected", "true")
      await expect(section(page, "Tabs").getByText("Your plan, invoices and payment method.").first()).toBeVisible()
      await expectIndicatorOnSelected(list)
    })

    test("Tab shows a solid 2px outline in --ring, at once; arrows switch the panel", async ({ page, isMobile }) => {
      test.skip(isMobile, "no Tab on a phone")
      const list = tablist(page, "Settings")
      const account = list.getByRole("tab", { name: "Account" })
      await account.focus()
      // focus() from script does not always match :focus-visible; a real Tab does.
      await page.keyboard.press("Shift+Tab")
      await page.keyboard.press("Tab")
      await expect(account).toBeFocused()
      const ring = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ring"))
      expect(await css(account, "outline-style")).toBe("solid")
      expect(await css(account, "outline-width")).toBe("2px")
      expect(await css(account, "outline-offset")).toBe("2px")
      expect(await css(account, "outline-color")).toBe(await resolveColor(page, ring.trim()))
      expect(await css(account, "transition-property")).not.toMatch(/outline|all/)

      await page.keyboard.press("ArrowRight")
      const password = list.getByRole("tab", { name: "Password" })
      await expect(password).toBeFocused()
      await expect(password).toHaveAttribute("aria-selected", "true")
      await expect(section(page, "Tabs").getByText("Change your password. You stay signed in on this device.").first()).toBeVisible()
    })

    test("Tab from the selected tab moves into the panel, which shows the outline", async ({ page, isMobile }) => {
      test.skip(isMobile, "no Tab on a phone")
      const list = tablist(page, "Settings")
      await list.getByRole("tab", { name: "Account" }).focus()
      await page.keyboard.press("Tab")
      const panel = section(page, "Tabs").getByRole("tabpanel", { name: "Account" }).first()
      await expect(panel).toBeFocused()
      expect(await css(panel, "outline-style")).toBe("solid")
      expect(await css(panel, "outline-width")).toBe("2px")
    })

    test("a disabled tab fades, keeps pointer events and focus, never opens, and its tooltip says why", async ({ page, isMobile }) => {
      const list = tablist(page, "Workspace")
      const audit = list.getByRole("tab", { name: "Audit log" })
      await expect(audit).toHaveAttribute("aria-disabled", "true")
      expect(await css(audit, "opacity")).toBe("0.6")
      expect(await css(audit, "cursor")).toBe("not-allowed")
      expect(await css(audit, "pointer-events")).not.toBe("none")
      // The reason is its tooltip, read as its description.
      await expect(audit).toHaveAccessibleDescription("Available on the Business plan")
      await audit.click({ force: true })
      await expect(list.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true")

      if (isMobile) return // no arrow keys on a phone
      await list.getByRole("tab", { name: "Overview" }).focus()
      await page.keyboard.press("ArrowRight")
      // Arrows reach it (unlike SegmentedControl's radio group) but do not select it.
      await expect(audit).toBeFocused()
      await expect(audit).toHaveAttribute("aria-selected", "false")
      await expect(page.getByRole("tooltip", { name: "Available on the Business plan" })).toBeVisible()
      await page.keyboard.press("ArrowRight")
      await expect(list.getByRole("tab", { name: "Members" })).toHaveAttribute("aria-selected", "true")
    })
  })
}

test("right to left: tabs start at the right, arrows follow, the surface stays on the tab", async ({ page, isMobile }) => {
  await open(page)
  // The Arabic labels: settings الإعدادات, account الحساب, password كلمة المرور, billing الفوترة.
  const list = tablist(page, "الإعدادات")
  const [account, billing] = await Promise.all([
    list.getByRole("tab", { name: "الحساب" }).boundingBox(),
    list.getByRole("tab", { name: "الفوترة" }).boundingBox(),
  ])
  expect(account!.x).toBeGreaterThan(billing!.x)
  await expectIndicatorOnSelected(list)

  if (isMobile) return // no arrow keys on a phone
  await list.getByRole("tab", { name: "الحساب" }).focus()
  // Password is to the left of Account in RTL, so ArrowLeft goes forward to it.
  await page.keyboard.press("ArrowLeft")
  await expect(list.getByRole("tab", { name: "كلمة المرور" })).toHaveAttribute("aria-selected", "true")
  await expectIndicatorOnSelected(list)
})

test.describe("Tabs · forced colors", () => {
  test.use({ forcedColors: "active", colorScheme: "light" })
  test.skip(({ browserName }) => browserName !== "chromium", "forced-colors emulation is Chromium-only")

  test("the list keeps a border, the selection is Highlight with HighlightText", async ({ page }) => {
    await open(page)
    const list = tablist(page, "Settings")
    expect(await css(list, "border-top-style")).toBe("solid")
    expect(await css(list, "border-top-color")).toBe(await resolveColor(page, "ButtonBorder"))
    expect(await css(list.locator("[data-slot=tabs-indicator]"), "background-color")).toBe(await resolveColor(page, "Highlight"))
    expect(await css(list.getByRole("tab", { name: "Account" }), "color")).toBe(await resolveColor(page, "HighlightText"))
  })
})

test.describe("Tabs · reduced motion", () => {
  test.use({ reducedMotion: "reduce" })

  test("the selection jumps instead of sliding", async ({ page }) => {
    await open(page)
    const list = tablist(page, "Settings")
    const indicator = list.locator("[data-slot=tabs-indicator]")
    await expect(indicator).toBeVisible()
    expect(await css(indicator, "transition-property")).toBe("none")
  })
})

test.describe("Tabs · kitchen sink", () => {
  const sink = "/fixtures/tabs/kitchen-sink"
  const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

  test("a click on a tab half under the fade opens it", async ({ page }) => {
    await page.goto(sink)
    await variant(page, "overflow").scrollIntoViewIfNeeded()
    const list = variant(page, "overflow").getByRole("tablist", { name: "Workspace sections", exact: true })
    const scroller = list.locator("xpath=..")
    const s = (await scroller.boundingBox())!
    let edge: Locator | undefined
    for (const tab of await list.getByRole("tab").all()) {
      const b = (await tab.boundingBox())!
      if (b.x < s.x + s.width && b.x + b.width > s.x + s.width) edge = tab
    }
    expect(edge, "a tab cut by the right edge").toBeDefined()
    const b = (await edge!.boundingBox())!
    await page.mouse.click(b.x + 4, b.y + b.height / 2)
    await expect(edge!).toHaveAttribute("aria-selected", "true")
    await expect(variant(page, "overflow").getByRole("tabpanel").first()).toBeVisible()
  })

  test("a tab at rest is muted and comes to full strength under the pointer", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on touch")
    await page.goto(sink)
    const password = variant(page, "demo").getByRole("tab", { name: "Password" })
    const rest = await css(password, "color")
    await password.hover()
    const full = await resolveColor(page, "var(--secondary-foreground)")
    await expect.poll(() => css(password, "color")).toBe(full)
    expect(rest).not.toBe(full)
  })

  test("with activateOnFocus off, the arrows move focus and Enter opens the tab", async ({ page }) => {
    await page.goto(sink)
    const list = variant(page, "manual activation").getByRole("tablist")
    await list.getByRole("tab", { name: "Draft" }).focus()
    await page.keyboard.press("ArrowRight")
    const published = list.getByRole("tab", { name: "Published" })
    await expect(published).toBeFocused()
    await expect(published).toHaveAttribute("aria-selected", "false")
    await page.keyboard.press("Enter")
    await expect(published).toHaveAttribute("aria-selected", "true")
  })

  test("the controlled tabs report each change", async ({ page }) => {
    await page.goto(sink)
    await variant(page, "controlled").getByRole("tab", { name: "Week" }).click()
    await expect(page.getByTestId("controlled-value")).toHaveText("week")
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(sink)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})

test.describe("Tabs · before hydration", () => {
  test("the server's HTML already shows the selection under the selected tab", async ({ page, browserName }) => {
    // The app's scripts never load, so React never hydrates; the styles do, and Base
    // UI's inline script in the HTML places the indicator.
    await page.route(/\/_next\/static\/.*\.js(\?|$)/, (route) => route.abort())
    await page.goto("/fixtures/tabs/kitchen-sink")
    const list = page.locator('section[data-variant="demo"] [role=tablist]')
    const indicator = list.locator("[data-slot=tabs-indicator]")
    await expect(indicator).toBeVisible()
    const [i, t] = await Promise.all([indicator.boundingBox(), list.getByRole("tab", { name: "Account" }).boundingBox()])
    expect(Math.abs(i!.x - t!.x)).toBeLessThanOrEqual(1)
    // Firefox runs Base UI's script while it is still laying the page out and measures the
    // tab some pixels narrower (79 of 88 on a Mac, 2 fewer on Linux); React measures again
    // once it loads. The indicator still starts under the tab and covers most of it.
    if (browserName === "firefox") expect(i!.width).toBeGreaterThan(t!.width * 0.8)
    else expect(Math.abs(i!.width - t!.width)).toBeLessThanOrEqual(1)
  })
})
