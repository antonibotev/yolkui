import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Field's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/field/kitchen-sink"
const variant = (page: Page, name: string) => page.locator(`section[data-variant="${name}"]`)

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// A disabled Field fades its label and description with its control. They are a label
// and a paragraph beside the input, so axe cannot tell they belong to an inactive
// control and holds them to 4.5:1; WCAG 1.4.3 exempts an inactive control's text.
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-slot=field][data-disabled] > [data-slot=field-description]")
    .analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with the validation errors showing · ${theme}`, async ({ page, isMobile }) => {
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    test.skip(isMobile, "keyboard")
    await variant(page, "validation").getByRole("textbox", { name: "Username" }).fill("x")
    await variant(page, "required").getByRole("textbox", { name: "Full name" }).focus()
    await page.keyboard.type("a")
    await page.keyboard.press("Backspace")
    await page.keyboard.press("Tab")
    await expect(variant(page, "required").getByRole("alert")).toBeVisible()
    expect(await axe(page)).toEqual([])
  })
}

test("the tree of a field, an invalid one, a fieldset and a settings row", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "demo")).toMatchAriaSnapshot(`
    - region "demo":
      - text: Email
      - textbox "Email":
        - /placeholder: you@example.com
      - paragraph: We only use it to send receipts.
      - text: Email
      - textbox "Email" [invalid]: ada@yolkui
      - alert: Enter a full address, like ada@yolkui.com.
  `)
  await expect(variant(page, "fieldset")).toMatchAriaSnapshot(`
    - region "fieldset":
      - group "Shipping address":
        - text: ""
        - paragraph: Where the parcel goes.
        - text: Street
        - textbox "Street"
        - text: or Pickup point
        - textbox "Pickup point"
  `)
  await expect(variant(page, "settings row")).toMatchAriaSnapshot(`
    - region "settings row":
      - text: Marketing emails
      - paragraph: At most twice a month.
      - switch "Marketing emails"
  `)
})

test("the tree of validation errors and a disabled field", async ({ page }) => {
  await page.goto(sink)
  await expect(variant(page, "validation")).toMatchAriaSnapshot(`
    - region "validation":
      - text: Username
      - textbox "Username": ada lovelace
      - paragraph: Shown on your profile.
      - text: New password
      - textbox "New password" [invalid]: horse
      - button "Show password"
      - alert:
        - list:
          - listitem: /Use at least \\d+ characters\\./
          - listitem: Add a number.
  `)
  await expect(variant(page, "disabled")).toMatchAriaSnapshot(`
    - region "disabled":
      - text: Workspace
      - textbox "Workspace" [disabled]: yolkui
      - paragraph: Set when the workspace was made.
  `)
})
