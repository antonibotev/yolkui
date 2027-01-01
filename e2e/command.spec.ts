import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, hoverItem, hydrated, resolveColor } from "./helpers"

// Command in a real browser, what jsdom cannot do or measure: the sizes, the colour
// of the lit item, the list scrolling to it, where focus stays, the empty message
// coming into view, the dialog's place on the screen, a form around it, RTL, a
// phone, 320px and forced colors. The rest of its list is in tests/command.test.tsx.

const sink = "/fixtures/command/kitchen-sink"
const box = async (locator: Locator) => (await locator.boundingBox())!
const variant = (page: Page, name: string) => page.locator(`[data-variant="${name}"]`)
const field = (scope: Locator | Page) => scope.getByRole("combobox")
const lit = (scope: Locator | Page) => scope.locator("[data-slot=command-item][data-highlighted]")

async function open(page: Page, mode: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("mode", t), mode)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.mode === t, mode)
  await hydrated(field(variant(page, "demo")))
}

/** The dialog has finished opening: full opacity at full scale. */
async function settled(dialog: Locator) {
  await expect(dialog).toBeVisible()
  await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
  await dialog.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)))
}

test.describe("Command", () => {
  test("the frame is 8 round, the field 40 tall over a line, a row 32 tall and 4 round", async ({ page }) => {
    await open(page)
    const demo = variant(page, "demo")
    expect(await css(demo.locator("[data-slot=command]"), "border-radius")).toBe("8px")
    expect((await box(demo.locator("[data-slot=command-input-wrapper]"))).height).toBe(40)
    expect(await css(demo.locator("[data-slot=command-input-wrapper]"), "border-bottom-width")).toBe("1px")
    const row = demo.getByRole("option", { name: "Calendar" })
    expect((await box(row)).height).toBe(32)
    expect(await css(row, "border-radius")).toBe("4px")
    expect((await box(demo.locator("[data-slot=command-group-heading]").first())).height).toBe(28)
    const icon = row.locator("svg").first()
    expect((await box(icon)).width).toBe(14)
    expect(await css(icon, "stroke-width")).toBe("2.571px")
  })

  for (const mode of ["light", "dark"] as const) {
    test(`the first command is lit as the page loads, in the highlight fill · ${mode}`, async ({ page }) => {
      await open(page, mode)
      const demo = variant(page, "demo")
      await expect(lit(demo)).toHaveText("Calendar")
      const fill = await resolveColor(page, mode === "dark" ? "var(--muted)" : "var(--accent)")
      expect(await css(lit(demo), "background-color")).toBe(fill)
      expect(await css(demo.getByRole("option", { name: "Search emoji" }), "background-color")).toBe("rgba(0, 0, 0, 0)")
    })
  }

  test("the pointer lights the command under it, and only that one", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no pointer")
    await open(page)
    const demo = variant(page, "demo")
    await hoverItem(demo.getByRole("option", { name: /Billing/ }))
    await expect(lit(demo)).toHaveText(/Billing/)
    await expect(lit(demo)).toHaveCount(1)
    expect(await css(lit(demo), "background-color")).toBe(await resolveColor(page, "var(--accent)"))
  })

  test("a disabled command is faded and shows the not-allowed cursor", async ({ page }) => {
    await open(page)
    const row = variant(page, "demo").getByRole("option", { name: "Calculator" })
    expect(await css(row, "opacity")).toBe("0.6")
    expect(await css(row, "cursor")).toBe("not-allowed")
  })

  test("the arrow keys scroll the list so the lit command is in view, and wrap to the other end", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await open(page)
    const long = variant(page, "long list")
    const scroller = long.locator("[data-slot=command-list]")
    expect((await box(scroller)).height).toBe(288)
    await field(long).focus()
    const inView = async () => {
      const [row, view] = [await box(lit(long)), await box(scroller)]
      return row.y >= view.y - 1 && row.y + row.height <= view.y + view.height + 1
    }
    for (let step = 0; step < 14; step++) await page.keyboard.press("ArrowDown")
    await expect(lit(long)).toHaveText("Number 15")
    await expect.poll(inView).toBe(true)
    expect(await scroller.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
    for (let step = 0; step < 15; step++) await page.keyboard.press("ArrowUp")
    await expect(lit(long)).toHaveText("Number 24")
    await expect.poll(inView).toBe(true)
    await page.keyboard.press("ArrowDown")
    await expect(lit(long)).toHaveText("Number 1")
    await expect.poll(inView).toBe(true)
  })

  test("a click runs the command and leaves the text typed", async ({ page }) => {
    await open(page)
    const demo = variant(page, "demo")
    // Typed again until the list has filtered: on a slow machine the first text can land
    // before React owns the field, and React then puts its own empty value back.
    await expect(async () => {
      await field(demo).fill("pro")
      await expect(demo.getByRole("option", { name: "Calendar" })).toBeHidden({ timeout: 1000 })
    }).toPass()
    await demo.getByRole("option", { name: /Profile/ }).click()
    await expect(demo.getByRole("status").last()).toHaveText("Ran: Profile")
    await expect(field(demo)).toHaveValue("pro")
  })

  test("the empty message comes into view only when nothing matches, and the separators leave while searching", async ({ page }) => {
    await open(page)
    const demo = variant(page, "demo")
    const empty = demo.locator("[data-slot=command-empty]")
    await expect(empty).toBeHidden()
    await expect(demo.locator("[data-slot=command-separator]")).toBeVisible()
    await field(demo).fill("zzz")
    await expect(empty).toBeVisible()
    await expect(empty).toHaveText("No command found.")
    await expect(demo.getByRole("option")).toHaveCount(0)
    await expect(demo.locator("[data-slot=command-group]").first()).toBeHidden()
    await expect(field(demo)).not.toHaveAttribute("aria-activedescendant")
    await field(demo).fill("cal")
    await expect(empty).toBeHidden()
    await expect(demo.locator("[data-slot=command-separator]")).toBeHidden()
    await expect(demo.getByRole("option")).toHaveText(["Calendar", "Calculator"])
  })

  test("the field points at the lit command at every step", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await open(page)
    const demo = variant(page, "demo")
    await field(demo).focus()
    const pointed = () => field(demo).evaluate((el) => document.getElementById(el.getAttribute("aria-activedescendant") ?? "")?.textContent ?? null)
    await expect.poll(pointed).toBe("Calendar")
    await page.keyboard.press("ArrowDown")
    await expect.poll(pointed).toBe("Search emoji")
    await page.keyboard.type("bil")
    await expect.poll(pointed).toBe("Billing⌘B")
    await expect(lit(demo)).toHaveText("Billing⌘B")
    await expect(field(demo)).toBeFocused()
  })

  test("the whole box shows the field's focus as a 2px outline, at once", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus")
    await open(page)
    const demo = variant(page, "demo")
    const frame = demo.locator("[data-slot=command]")
    expect(await css(frame, "outline-style")).toBe("none")
    await page.keyboard.press("Tab")
    await expect(field(demo)).toBeFocused()
    expect(await css(frame, "outline-style")).toBe("solid")
    expect(await css(frame, "outline-width")).toBe("2px")
    expect(await css(frame, "outline-color")).toBe(await resolveColor(page, "var(--ring)"))
    expect(await css(frame, "transition-duration")).toBe("0s")
  })

  test("the checked command has a 14px check at its end, and the list is 192 tall", async ({ page }) => {
    await open(page)
    const checked = variant(page, "checked")
    const row = checked.getByRole("option", { name: "London (GMT)" })
    await expect(row).toHaveAttribute("aria-selected", "true")
    const [mark, rowBox] = [await box(row.locator("[data-slot=command-item-indicator]")), await box(row)]
    expect(mark.width).toBe(14)
    expect(Math.round(rowBox.x + rowBox.width - (mark.x + mark.width))).toBe(8)
    await expect(checked.locator("[data-slot=command-item-indicator]:visible")).toHaveCount(1)
    expect((await box(checked.locator("[data-slot=command-list]"))).height).toBe(192)
    await checked.getByRole("option", { name: "Berlin (CET)" }).click()
    await expect(checked.getByRole("option", { name: "Berlin (CET)" }).locator("[data-slot=command-item-indicator]")).toBeVisible()
    await expect(checked.locator("[data-slot=command-item-indicator]:visible")).toHaveCount(1)
  })

  test("under RTL the icon is at the right end of a row and the shortcut at the left", async ({ page }) => {
    await open(page)
    const row = variant(page, "right to left").getByRole("option", { name: /الإعدادات/ })
    const [rowBox, icon, shortcut] = [await box(row), await box(row.locator("svg").first()), await box(row.locator("[data-slot=command-shortcut]"))]
    expect(Math.round(rowBox.x + rowBox.width - (icon.x + icon.width))).toBe(8)
    expect(Math.round(shortcut.x - rowBox.x)).toBe(8)
    // The keys still read left to right: ⌘ before the comma.
    const keys = await row.locator("[data-slot=command-shortcut] [data-slot=kbd]").evaluate((el) => {
      const range = document.createRange()
      const text = el.firstChild!
      return [0, 1].map((index) => {
        range.setStart(text, index)
        range.setEnd(text, index + 1)
        return range.getBoundingClientRect().x
      })
    })
    expect(keys[0]).toBeLessThan(keys[1])
  })

  test("the row the pointer lit stays lit once the pointer leaves, and typing lights the first match", async ({ page, isMobile }) => {
    test.skip(isMobile, "a pointer")
    await open(page)
    const demo = variant(page, "demo")
    await hoverItem(demo.getByRole("option", { name: /Billing/ }))
    await expect(lit(demo)).toHaveText(/Billing/)
    await page.mouse.move(2, 2)
    // Two frames: the highlight used to go back to the first row once the pointer was out.
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
    await expect(lit(demo)).toHaveText(/Billing/)
    await field(demo).fill("cal")
    await expect(lit(demo)).toHaveText(/Calendar/)
  })

  test("the text in the field is 16px on a phone and 14px on a wide screen", async ({ page, isMobile }) => {
    await open(page)
    const input = field(variant(page, "demo"))
    if (!isMobile) expect(await css(input, "font-size")).toBe("14px")
    await page.setViewportSize({ width: 390, height: 800 })
    expect(await css(input, "font-size")).toBe("16px")
  })

  test("at 320px nothing scrolls sideways, and the palette stays inside the screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await open(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await variant(page, "dialog").getByRole("button", { name: /Open the command palette/ }).click()
    const dialog = page.getByRole("dialog")
    await settled(dialog)
    const frame = await box(dialog)
    expect(frame.x).toBeGreaterThanOrEqual(0)
    expect(frame.x + frame.width).toBeLessThanOrEqual(320)
  })
})

test.describe("CommandDialog", () => {
  const opener = (page: Page) => variant(page, "dialog").getByRole("button", { name: /Open the command palette/ })

  test("opens a fifth down the screen with focus in the field, and the field stays put as the list shortens", async ({ page }) => {
    await open(page)
    await opener(page).click()
    const dialog = page.getByRole("dialog", { name: "Command palette" })
    await settled(dialog)
    await expect(field(dialog)).toBeFocused()
    const height = page.viewportSize()!.height
    const before = await box(dialog)
    expect(Math.abs(before.y - height * 0.2)).toBeLessThanOrEqual(1)
    await field(dialog).fill("dark")
    await expect(dialog.getByRole("option")).toHaveText(["Dark theme"])
    const after = await box(dialog)
    expect(after.y).toBe(before.y)
    expect(after.height).toBeLessThan(before.height)
    // The palette is all there is: the dialog holds the focus, the box draws no outline.
    expect(await css(dialog.locator("[data-slot=command]"), "outline-style")).toBe("none")
    await expect(dialog.getByRole("button", { name: "Close" })).toHaveCount(0)
  })

  test("Ctrl+J opens it, Enter runs the lit command and closes it, focus back on the button", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await open(page)
    await opener(page).focus()
    await page.keyboard.press("Control+j")
    const dialog = page.getByRole("dialog", { name: "Command palette" })
    await settled(dialog)
    await page.keyboard.type("doc")
    await expect(lit(dialog)).toHaveText("Documents")
    await page.keyboard.press("Enter")
    await expect(dialog).toBeHidden()
    await expect(variant(page, "dialog").getByRole("status")).toHaveText("Ran: Documents")
    await expect(opener(page)).toBeFocused()
  })

  test("Escape and a click outside close it, and the page behind does not scroll meanwhile", async ({ page, isMobile }) => {
    await open(page)
    const dialog = page.getByRole("dialog", { name: "Command palette" })
    await opener(page).click()
    await settled(dialog)
    // A phone has no wheel; its scroll lock is the same one.
    if (!isMobile) {
      await page.mouse.move(200, 400)
      await page.mouse.wheel(0, 400)
      await page.waitForTimeout(200)
      expect(await page.evaluate(() => window.scrollY)).toBe(0)
    }
    await page.mouse.click(5, 5)
    await expect(dialog).toBeHidden()
    if (isMobile) return
    await opener(page).click()
    await settled(dialog)
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    await expect(opener(page)).toBeFocused()
  })

  test("takes a × when asked, which closes it", async ({ page }) => {
    await open(page)
    await variant(page, "dialog with close").getByRole("button", { name: "Open the fruit palette" }).click()
    const dialog = page.getByRole("dialog", { name: "Fruit palette" })
    await settled(dialog)
    await dialog.getByRole("button", { name: "Close" }).click()
    await expect(dialog).toBeHidden()
  })
})

test.describe("Command, in a form and in forced colors", () => {
  test("Enter on a lit command runs it and never submits the form around it", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on a phone")
    await page.goto("/fixtures/command")
    await hydrated(field(page))
    await field(page).focus()
    await page.keyboard.type("ban")
    await expect(lit(page)).toHaveText("Banana")
    await page.keyboard.press("Enter")
    await expect(page.getByLabel("Ran")).toHaveText("Banana")
    await expect(page.getByLabel("Times sent")).toHaveText("0")
  })

  test("in forced colors the lit command takes Highlight and HighlightText, and a disabled one GrayText at full strength", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colors emulation is Chromium only")
    await page.emulateMedia({ forcedColors: "active" })
    await open(page)
    const demo = variant(page, "demo")
    expect(await css(lit(demo), "background-color")).toBe(await resolveColor(page, "Highlight"))
    expect(await css(lit(demo), "color")).toBe(await resolveColor(page, "HighlightText"))
    const disabled = demo.getByRole("option", { name: "Calculator" })
    await hoverItem(demo.getByRole("option", { name: /Billing/ }))
    await expect(lit(demo)).toHaveText(/Billing/)
    for (const part of ["svg", "[data-slot=command-shortcut]"]) expect(await css(lit(demo).locator(part).first(), "color"), part).toBe(await resolveColor(page, "HighlightText"))
    const current = variant(page, "checked").getByRole("option", { name: "London (GMT)" })
    await hoverItem(current)
    await expect(current).toHaveAttribute("data-highlighted", "")
    expect(await css(current.locator("[data-slot=command-item-indicator]"), "color")).toBe(await resolveColor(page, "HighlightText"))
    expect(await css(disabled, "color")).toBe(await resolveColor(page, "GrayText"))
    expect(await css(disabled, "opacity")).toBe("1")
    expect(await css(demo.locator("[data-slot=command-separator]"), "background-color")).toBe(await resolveColor(page, "CanvasText"))
  })
})
