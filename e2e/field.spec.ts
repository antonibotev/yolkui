import { expect, test, type Locator, type Page } from "@playwright/test"
import { css, open, resolveColor, section } from "./helpers"

// Field in a real browser, what jsdom cannot do or measure: the gaps, a control beside
// its label, the error's icon and words, the browser's own validation message, the
// fieldset, responsive rows, disabled, RTL and 320px. Fixtures: the playground (the
// Field horizontal example in the Checkbox section, the Label example in the Radio
// Group section) and the kitchen sink. The rest of its list is in tests/field.test.tsx.

const sink = "/fixtures/field/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)
const box = async (locator: Locator) => (await locator.boundingBox())!

test.describe("Field horizontal and Label", () => {
  test("a control beside its label sits on the first line, 8 apart", async ({ page }) => {
    await open(page)
    for (const [title, role, name] of [
      ["Checkbox", "checkbox", "Weekly digest"],
      ["Checkbox", "checkbox", "Security alerts"],
      ["Radio Group", "radio", "Always light"],
    ] as const) {
      const s = section(page, title)
      const control = (await s.getByRole(role, { name, exact: false }).boundingBox())!
      const label = (await s.getByText(name, { exact: true }).boundingBox())!
      expect(control.y - label.y).toBe(2)
      expect(Math.round(label.x - (control.x + control.width))).toBe(8)
    }
  })

  test("the description sits under the label's text, not the box", async ({ page }) => {
    await open(page)
    const s = section(page, "Checkbox")
    const label = (await s.getByText("Security alerts", { exact: true }).boundingBox())!
    const description = (await s.getByText("New sign-ins and password changes", { exact: false }).boundingBox())!
    expect(Math.round(description.x)).toBe(Math.round(label.x))
  })

  test("hover on a label after the control lights it, and the cursor points", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on touch")
    await open(page)
    const s = section(page, "Checkbox")
    const box = s.getByRole("checkbox", { name: "Weekly digest" })
    const rest = await css(box, "box-shadow")
    const label = s.getByText("Weekly digest", { exact: true })
    await label.hover()
    await expect.poll(() => css(box, "box-shadow")).not.toBe(rest)
    expect(await css(label, "cursor")).toBe("pointer")
    await label.click()
    await expect(box).toHaveAttribute("aria-checked", "true")
    await label.hover()
    expect(await css(box, "background-color")).toBe(await resolveColor(page, "var(--primary-hover)"))
  })

  test("a Label after a disabled radio fades with it and shows not-allowed", async ({ page }) => {
    await open(page)
    const s = section(page, "Radio Group")
    const label = s.getByText("Match the system", { exact: true })
    expect(await css(label, "opacity")).toBe("0.6")
    expect(await css(label, "cursor")).toBe("not-allowed")
    expect(await css(s.getByRole("radio", { name: "Match the system" }), "opacity")).toBe("0.6")
  })
})

test.describe("Field · kitchen sink", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(sink)
  })

  test("label, control and description are 6 apart, and fields in a FieldGroup 24 apart", async ({ page }) => {
    const demo = variant(page, "demo")
    const label = await box(demo.getByText("Email").first())
    const field = await box(demo.getByRole("textbox").first().locator("xpath=ancestor::*[@data-slot='input'][1]"))
    expect(Math.round(field.y - (label.y + label.height))).toBe(6)
    const set = variant(page, "fieldset")
    const street = await box(set.locator("[data-slot=field]").first())
    const separator = await box(set.locator("[data-slot=field-separator]"))
    expect(Math.round(separator.y - (street.y + street.height))).toBe(24)
  })

  test("an error shows its icon beside its words in --destructive", async ({ page }) => {
    const error = variant(page, "demo").getByRole("alert")
    await expect(error.locator("svg")).toBeVisible()
    expect(await css(error, "color")).toBe(await resolveColor(page, "var(--destructive)"))
  })

  test("with several errors the icon sits beside the first one", async ({ page }) => {
    const error = variant(page, "validation").getByRole("alert").filter({ has: page.getByRole("list") })
    const icon = await box(error.locator("svg"))
    const first = await box(error.getByRole("listitem").first())
    expect(icon.y + icon.height / 2).toBeCloseTo(first.y + first.height / 2, 0)
  })

  test("validate's message appears as the field loses focus, and leaves once it is fixed", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard")
    const v = variant(page, "validation")
    const username = v.getByRole("textbox", { name: "Username" })
    await username.fill("x")
    await page.keyboard.press("Tab")
    await expect(v.getByRole("alert").first()).toHaveText("Use 3 to 20 letters, numbers or dashes.")
    await username.fill("ada")
    await page.keyboard.press("Tab")
    await expect(v.getByText("Use 3 to 20 letters, numbers or dashes.")).toBeHidden()
  })

  test("an emptied required field shows the browser's own message", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard")
    const v = variant(page, "required")
    const name = v.getByRole("textbox", { name: "Full name" })
    await name.fill("a")
    await name.fill("")
    await page.keyboard.press("Tab")
    const alert = v.getByRole("alert")
    await expect(alert).toBeVisible()
    expect((await alert.innerText()).trim().length).toBeGreaterThan(5)
    await expect(name).toHaveAttribute("aria-invalid", "true")
  })

  test("a FieldSet is a fieldset named by its legend", async ({ page }) => {
    const set = variant(page, "fieldset").getByRole("group", { name: "Shipping address" })
    expect(await set.evaluate((el) => el.tagName)).toBe("FIELDSET")
  })

  test("a responsive field stacks in a narrow group and sits in a row once the group is md wide", async ({ page }) => {
    const r = variant(page, "responsive")
    const title = r.getByText("Display name", { exact: true })
    const input = r.getByRole("textbox")
    // The fixture's column is narrower than md (448): the group is a container, so it
    // is the group's width that counts, set here.
    const group = r.locator("[data-slot=field-group]")
    await group.evaluate((el) => (el.style.width = "360px"))
    expect((await box(input)).y).toBeGreaterThan((await box(title)).y + 20)
    await group.evaluate((el) => (el.style.width = "520px"))
    expect(Math.abs((await box(title)).y - (await box(input)).y)).toBeLessThan(20)
  })

  test("a disabled field fades its label to 60% and its control is out of reach", async ({ page }) => {
    const d = variant(page, "disabled")
    expect(await css(d.locator("[data-slot=field-label]"), "opacity")).toBe("0.6")
    await expect(d.getByRole("textbox", { name: "Workspace" })).toBeDisabled()
  })

  test("a settings row puts the switch at the end, its label beside it", async ({ page }) => {
    const row = variant(page, "settings row")
    const label = await box(row.getByText("Marketing emails"))
    const control = await box(row.getByRole("switch", { name: "Marketing emails" }))
    expect(control.x).toBeGreaterThan(label.x + label.width)
  })

  test("in RTL the error's icon sits at the right, before its words", async ({ page }) => {
    const alert = variant(page, "rtl").getByRole("alert")
    const icon = await box(alert.locator("svg"))
    const words = await box(alert)
    expect(icon.x + icon.width).toBeGreaterThan(words.x + words.width - 16)
  })

  test("at 320px nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(sink)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})

