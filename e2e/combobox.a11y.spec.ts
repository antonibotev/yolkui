import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Combobox's accessibility in a real browser: axe in each state and both themes (with
// real colours, so contrast is checked too), and ARIA snapshots of the tree a screen
// reader gets. The page-structure rules are off: a fixture is not a page.

const sink = "/fixtures/combobox/kitchen-sink"

async function openIn(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
  await page.goto(sink)
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme)
}

// Base UI's focus guards (Floating UI's aria-hidden spans with tabindex 0) pass focus on
// the moment Tab reaches one, so a reader never stops on them. While a list is open,
// Base UI also hides the rest of the page from assistive technology (aria-hidden),
// all but the controls before and after the field, which is where Tab goes, and Tab
// closes the list first: so with a list open axe reads only the open field and
// its list. The test below proves Tab never lands on anything hidden.
async function axe(page: Page, only?: string) {
  let builder = new AxeBuilder({ page })
    .disableRules(["region", "landmark-one-main", "page-has-heading-one"])
    .exclude("[data-base-ui-focus-guard]")
  if (only) builder = builder.include(only).include("[data-slot=combobox-content]")
  const { violations } = await builder.analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations as it loads, and with each variant's list open and an item lit · ${theme}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "Escape closes each list")
    // An axe run per variant: GitHub's runners took over 30s.
    test.slow()
    await openIn(page, theme)
    expect(await axe(page)).toEqual([])
    const popup = page.locator("[data-slot=combobox-content]")
    for (const variant of await page.locator("section[data-variant]").all()) {
      const control = variant
        .locator("[data-slot=combobox-chips-trigger]:not([aria-readonly=true]), [data-slot=input-group] input[role=combobox]:not([readonly]):not(:disabled)")
        .first()
      if (!(await control.count())) continue
      await control.scrollIntoViewIfNeeded()
      await control.focus()
      const chips = (await control.getAttribute("data-slot")) === "combobox-chips-trigger"
      await page.keyboard.press(chips ? "Enter" : "ArrowDown")
      await expect(popup).toBeVisible()
      if (chips) await page.keyboard.press("ArrowDown")
      await page.waitForTimeout(200)
      const name = await variant.getAttribute("data-variant")
      await control.evaluate((el) => el.closest("[data-slot=input-group], [data-slot=combobox-chips]")?.setAttribute("data-axe-open", ""))
      expect(await axe(page, "[data-axe-open]"), `${name} open`).toEqual([])
      await page.evaluate(() => document.querySelector("[data-axe-open]")?.removeAttribute("data-axe-open"))
      await page.keyboard.press("Escape")
      await expect(popup).toBeHidden()
    }
  })
}

test("Tab from an open list never rests on a hidden focus guard", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard focus")
  await page.goto(sink)
  // Not the first variant: before the page's first field there is nothing to go back to.
  for (const [variant, key] of [["controlled", "ArrowDown"], ["multiple", "Enter"]] as const) {
    for (const tab of ["Tab", "Shift+Tab"]) {
      const control = page.locator(`[data-variant="${variant}"]`).locator("[data-slot=combobox-chips-trigger], input[role=combobox]").first()
      await control.focus()
      await page.keyboard.press(key)
      await expect(page.locator("[data-slot=combobox-content]")).toBeVisible()
      await page.keyboard.press(tab)
      await expect
        .poll(() => page.evaluate(() => document.activeElement?.closest("[data-base-ui-focus-guard], [aria-hidden=true]") === null))
        .toBe(true)
      expect(await page.evaluate(() => document.activeElement !== document.body), `${variant} ${tab}`).toBe(true)
      await page.keyboard.press("Escape")
    }
  }
})

test("the tree of a closed and an open field", async ({ page }) => {
  await page.goto(sink)
  const demo = page.locator('[data-variant="demo"]')
  await expect(demo).toMatchAriaSnapshot(`
    - region "demo":
      - text: Framework
      - group:
        - combobox "Framework"
        - button "Framework"
      - paragraph: Used for the project template.
  `)
  await demo.getByRole("combobox").focus()
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("listbox")).toMatchAriaSnapshot(`
    - listbox "Framework":
      - option "Next.js"
      - option "Remix"
      - option "Astro"
      - option "SvelteKit"
      - option "Nuxt"
  `)
})

test("the tree of the chips, their dialog, groups and read-only", async ({ page }) => {
  await page.goto(sink)
  const multiple = page.locator('[data-variant="multiple"]')
  await expect(multiple).toMatchAriaSnapshot(`
    - region "multiple":
      - text: Frameworks
      - toolbar "Selected frameworks":
        - text: Next.js
        - button "Remove Next.js"
        - text: Astro
        - button "Remove Astro"
        - combobox "Frameworks"
      - paragraph: Pick any you work in.
  `)
  await multiple.locator("[data-slot=combobox-chips-trigger]").focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog")).toMatchAriaSnapshot(`
    - dialog "Frameworks":
      - combobox "Search frameworks" [expanded]
      - listbox "Search frameworks":
        - option "Next.js" [selected]
        - option "Remix"
        - option "Astro" [selected]
        - option "SvelteKit"
        - option "Nuxt"
        - option "Gatsby"
  `)
  await page.keyboard.press("Escape")
  await page.locator('[data-variant="groups"]').getByRole("combobox").focus()
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("listbox")).toMatchAriaSnapshot(`
    - listbox "Time zone":
      - group "Europe":
        - option "London (GMT)"
        - option "Berlin (CET)"
        - option "Paris (CET)"
      - group "Americas":
        - option "New York (EST)"
        - option "Chicago (CST)"
        - option "Los Angeles (PST)"
      - group "Asia":
        - option "Tokyo (JST)"
        - option "Singapore (SGT)"
  `)
  await page.keyboard.press("Escape")
  await expect(page.locator('[data-variant="read-only"]')).toMatchAriaSnapshot(`
    - region "read-only":
      - text: Framework
      - group:
        - combobox "Framework": Next.js
      - paragraph: Set when the project was created.
      - text: Frameworks
      - toolbar "Selected frameworks":
        - text: Next.js Astro
        - combobox "Frameworks"
      - paragraph: Only an admin can change them.
  `)
})
