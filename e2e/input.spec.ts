import { expect, test, type Page } from "@playwright/test"
import { css, open, resolveColor, section } from "./helpers"

// Input in a real browser, what jsdom cannot do or measure: heights, the focus outline,
// hover, invalid, disabled, read-only, number steps, the password and search buttons,
// the file field (pick, drag, clear), 16px on phones, forced colors, RTL and 320px.
// The playground's "Input" section (the docs examples) and the kitchen sink are the
// fixtures. The rest of its list is in tests/input.test.tsx.

const sink = "/fixtures/input/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

const surface = (control: import("@playwright/test").Locator) =>
  control.locator("xpath=ancestor::*[@data-slot='input'][1]")

for (const mode of ["light", "dark"] as const) {
  test.describe(`Input · ${mode}`, () => {
    test.beforeEach(async ({ page }) => open(page, mode))

    test("heights match Button at every size", async ({ page }) => {
      const s = section(page, "Input")
      for (const [size, h] of [["xs", 28], ["sm", 32], ["default", 36], ["lg", 40]] as const) {
        const field = surface(s.getByRole("textbox", { name: `Email, ${size}` }))
        const button = s.locator("div.flex", { has: page.getByRole("textbox", { name: `Email, ${size}` }) }).getByRole("button")
        expect((await field.boundingBox())!.height).toBe(h)
        expect((await button.boundingBox())!.height).toBe(h)
      }
    })

    test("in a pill an icon and the clear button sit as far from the end as from the top and bottom, at every size", async ({ page }) => {
      await page.goto("/fixtures/input/kitchen-sink")
      for (const size of ["xs", "sm", "default", "lg"]) {
        const field = surface(page.getByRole("searchbox", { name: `Search, pill ${size}`, exact: true }))
        const area = (await field.boundingBox())!
        const icon = (await field.locator("svg").first().boundingBox())!
        const clear = (await field.getByRole("button").locator("svg").boundingBox())!
        expect(icon.x - area.x, `${size} icon`).toBeCloseTo(icon.y - area.y, 0)
        expect(area.x + area.width - (clear.x + clear.width), `${size} clear`).toBeCloseTo(clear.y - area.y, 0)
      }
    })

    test("a click shows the close outline: 2px, -1px offset, --ring", async ({ page }) => {
      const control = section(page, "Input").getByRole("textbox", { name: "Rest" })
      await control.click()
      const field = surface(control)
      const ring = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ring"))
      expect(await css(field, "outline-style")).toBe("solid")
      expect(await css(field, "outline-width")).toBe("2px")
      expect(await css(field, "outline-offset")).toBe("-1px")
      expect(await css(field, "outline-color")).toBe(await resolveColor(page, ring.trim()))
      // No transitions on the surface: focus never fades in.
      expect(await css(field, "transition-duration")).toMatch(/^0s/)
    })

    test("invalid turns ring and outline --destructive", async ({ page }) => {
      const control = section(page, "Input").getByRole("textbox", { name: "Invalid" })
      const field = surface(control)
      const destructive = await resolveColor(
        page,
        (await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--destructive"))).trim(),
      )
      expect(await css(field, "box-shadow")).toContain(destructive)
      await control.click()
      expect(await css(field, "outline-color")).toBe(destructive)
    })

    test("hover darkens the ring, not while focused", async ({ page, isMobile }) => {
      test.skip(isMobile, "no hover on a phone")
      const control = section(page, "Input").getByRole("textbox", { name: "Rest" })
      const field = surface(control)
      const rest = await css(field, "box-shadow")
      await field.hover()
      const hover = await css(field, "box-shadow")
      expect(hover).not.toBe(rest)
      await control.click()
      expect(await css(field, "box-shadow")).toBe(rest)
    })

    test("disabled fades and does not take focus", async ({ page }) => {
      const control = section(page, "Input").getByRole("textbox", { name: "Disabled" })
      await expect(control).toBeDisabled()
      expect(Number(await css(surface(control), "opacity"))).toBeLessThan(1)
    })

    test("number fields hide the native spinners", async ({ page }) => {
      const control = section(page, "Input").getByRole("spinbutton", { name: "Weight" })
      // textfield drops the spinners in Firefox; WebKit and Chromium also get
      // appearance: none on ::-webkit-inner-spin-button, which getComputedStyle
      // cannot read, so the screenshot test covers those.
      expect(await css(control, "appearance")).toBe("textfield")
      // The value still steps from the keyboard.
      await control.click()
      await page.keyboard.press("ArrowUp")
      await expect(control).toHaveValue("73")
    })

    test("password toggle shows and hides the text", async ({ page }) => {
      const s = section(page, "Input")
      const field = s.getByLabel("Password", { exact: true })
      const toggle = field.locator("xpath=ancestor::*[@data-slot='input'][1]").getByRole("button", { name: "Show password" })
      await expect(field).toHaveAttribute("type", "password")
      await field.click()
      await toggle.click()
      await expect(toggle).toHaveAttribute("aria-pressed", "true")
      await expect(field).toHaveAttribute("type", "text")
      await expect(field).toBeFocused()
      await toggle.click()
      await expect(field).toHaveAttribute("type", "password")
    })

    test("Textarea grows with its content", async ({ page }) => {
      // The first "Notes" is the demo's; the second belongs to the states example.
      const area = section(page, "Input").getByRole("textbox", { name: "Notes" }).first()
      const before = (await area.boundingBox())!.height
      await area.click()
      await area.press("End")
      await area.pressSequentially("\nline two\nline three\nline four\nline five")
      await expect.poll(async () => (await area.boundingBox())!.height).toBeGreaterThan(before)
    })

    test("FileInput shows our text, picks a file, and clears it", async ({ page }) => {
      const s = section(page, "Input")
      const input = s.getByLabel("Attachment")
      const field = surface(input)
      await expect(field).toContainText("Choose file")
      await expect(field).toContainText("No file chosen")
      await input.setInputFiles({ name: "a-very-long-quarterly-report-final.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") })
      await expect(field).toContainText(".pdf")
      const remove = field.getByRole("button", { name: "Remove file" })
      await remove.click()
      await expect(field).toContainText("No file chosen")
      await expect(input).toBeFocused()
    })

    test("FileInput lights up on a dragged file and refuses a wrong type", async ({ page }) => {
      test.slow()
      const s = section(page, "Input")
      const drag = async (label: string, type: string) => {
        const field = surface(s.getByLabel(label))
        const data = await page.evaluateHandle((t) => {
          const dt = new DataTransfer()
          dt.items.add(new File(["x"], "file", { type: t }))
          return dt
        }, type)
        await field.dispatchEvent("dragenter", { dataTransfer: data })
        return field
      }
      const ok = await drag("Images only, several", "image/png")
      await expect(ok).toHaveAttribute("data-drag", "accept")
      await expect(ok).toContainText("Drop files here")
      expect(await css(ok, "outline-style")).toBe("solid")

      // A field with no accept takes any type. Reload so the images-only field
      // starts with no drag counted, then give it a PDF.
      const refused = await drag("Attachment", "application/pdf")
      await expect(refused).toHaveAttribute("data-drag", "accept")
      await page.reload()
      await page.waitForFunction((t) => document.documentElement.dataset.mode === t, mode)
      // Dragged again until React has hydrated: on a slow runner the first drag after the
      // reload can reach the server's HTML before React listens.
      let bad = surface(s.getByLabel("Images only, several"))
      await expect(async () => {
        bad = await drag("Images only, several", "application/pdf")
        await expect(bad).toHaveAttribute("data-drag", "reject", { timeout: 1000 })
      }).toPass()
      await expect(bad).toContainText("Images only")
      const destructive = await resolveColor(
        page,
        (await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--destructive"))).trim(),
      )
      expect(await css(bad, "outline-color")).toBe(destructive)
    })
  })
}

test.describe("Input · phone", () => {
  test.skip(({ isMobile }) => !isMobile, "phone only")

  test("every text field is 16px, so iOS never zooms on focus", async ({ page }) => {
    await open(page)
    const sizes = await section(page, "Input")
      .locator("input:not([type=file]):not([type=hidden]), textarea")
      .evaluateAll((els) => els.map((el) => [el.getAttribute("aria-label") ?? el.id, getComputedStyle(el).fontSize]))
    const small = sizes.filter(([, size]) => parseFloat(size!) < 16)
    expect(small).toEqual([])
  })
})

test.describe("Input · forced colors", () => {
  test.use({ forcedColors: "active", colorScheme: "light" })
  test.skip(({ browserName }) => browserName !== "chromium", "forced-colors emulation is Chromium-only")

  test("fields keep a border, a disabled one turns GrayText", async ({ page }) => {
    await open(page)
    const s = section(page, "Input")
    const rest = surface(s.getByRole("textbox", { name: "Rest" }))
    expect(await css(rest, "border-top-style")).toBe("solid")
    const disabled = surface(s.getByRole("textbox", { name: "Disabled" }))
    expect(await css(disabled, "border-top-color")).toBe(await resolveColor(page, "GrayText"))
    expect(await css(disabled, "opacity")).toBe("1")
  })
})

test.describe("Input · kitchen sink", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(sink)
  })

  test("a number field steps with the arrow keys", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard")
    const weight = variant(page, "addons").getByRole("spinbutton", { name: "Weight" })
    await weight.focus()
    await page.keyboard.press("ArrowUp")
    await expect(weight).toHaveValue("73")
  })

  test("Tab passes over a disabled password field and its show-password button", { tag: "@enhancement" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard")
    const row = variant(page, "disabled addons")
    await variant(page, "controlled").getByRole("textbox", { name: "Controlled name" }).focus()
    await page.keyboard.press("Tab")
    const focused = await page.evaluate(() => document.activeElement?.closest("section")?.getAttribute("data-variant"))
    expect(focused).not.toBe("disabled addons")
    await expect(row.getByRole("button", { name: "Show password" })).toHaveAttribute("aria-disabled", "true")
  })

  test("a click on the show-password button keeps focus in the field and shows the text", async ({ page }) => {
    const field = variant(page, "addons").getByLabel("Password", { exact: true })
    await field.click()
    await variant(page, "addons").getByRole("button", { name: "Show password" }).click()
    await expect(field).toBeFocused()
    await expect(field).toHaveAttribute("type", "text")
  })

  test("read-only keeps its value and takes focus with the outline", { tag: "@enhancement" }, async ({ page }) => {
    const field = variant(page, "states").getByRole("textbox", { name: "Read-only" })
    await field.click()
    await expect(field).toBeFocused()
    await page.keyboard.type("x")
    await expect(field).toHaveValue("ada@yolkui.com")
    expect(await css(field.locator("xpath=ancestor::*[@data-slot='input'][1]"), "outline-style")).toBe("solid")
  })

  test("the controlled field reports each key", async ({ page }) => {
    // Typed again until React has hydrated: on a slow runner the first fill can land in
    // the server's HTML before React listens.
    await expect(async () => {
      await variant(page, "controlled").getByRole("textbox", { name: "Controlled name" }).fill("Grace")
      await expect(page.getByTestId("controlled-echo")).toHaveText("Grace", { timeout: 1000 })
    }).toPass()
  })

  test("in RTL the search icon sits at the start, the right, and the buttons at the end, the left", async ({ page }) => {
    const rtl = variant(page, "rtl")
    const search = rtl.getByRole("searchbox")
    const field = (await search.locator("xpath=ancestor::*[@data-slot='input'][1]").boundingBox())!
    const icon = (await search.locator("xpath=ancestor::*[@data-slot='input'][1]").locator("svg").first().boundingBox())!
    const clear = (await rtl.getByRole("button", { name: "Clear search" }).boundingBox())!
    expect(icon.x).toBeGreaterThan(field.x + field.width / 2)
    expect(clear.x).toBeLessThan(field.x + field.width / 2)
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(sink)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})

