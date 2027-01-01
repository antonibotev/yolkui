import { expect, test } from "@playwright/test"

// One rule for every control and row: the icon follows the height. 28 and 32 tall hold a
// 14px icon, 36 and up a 16px one. A field on a phone has 16px text, so at 32 its icon
// stays 16. The line is 1.5px at each size.

const controls = ["button", "toggle", "toggle-group-item", "tabs-trigger", "segmented-control-item", "navigation-menu-trigger", "pagination-ellipsis", "pagination-link", "command-item", "listbox-item", "sidebar-menu-button"]
const fields = ["input", "input-group", "select-trigger", "native-select-wrapper"]

test("an icon is 14px in a control 28 or 32 tall and 16px in a taller one", async ({ page, isMobile }) => {
  await page.goto("/playground")
  const found = await page.evaluate(
    ({ controls, fields }) => {
      const slots = [...controls, ...fields]
      const rows = []
      for (const el of document.querySelectorAll<HTMLElement>(slots.map((slot) => `[data-slot="${slot}"]`).join(","))) {
        const height = Math.round(el.getBoundingClientRect().height)
        if (![28, 32, 36, 40].includes(height)) continue
        for (const svg of el.querySelectorAll("svg")) {
          // A key cap, a field's own button and a spinner have a size of their own.
          if (svg.closest("[data-slot=kbd], [data-slot=input-group-button], [data-slot=spinner]")) continue
          // A control inside another (a button in a field) is measured by itself.
          if (svg.closest(slots.map((slot) => `[data-slot="${slot}"]`).join(",")) !== el) continue
          // A select inside a field (a country code) asks for a 14px chevron itself.
          if (el.dataset.slot === "input-group" && svg.parentElement!.querySelector(":scope > select")) continue
          const { width } = svg.getBoundingClientRect()
          if (!width) continue
          const line = (parseFloat(getComputedStyle(svg).strokeWidth) * width) / 24
          rows.push({ slot: el.dataset.slot!, height, width, line: Math.round(line * 100) / 100, text: el.textContent!.slice(0, 30) })
        }
      }
      return rows
    },
    { controls, fields }
  )
  for (const slot of ["toggle", "input-group", "select-trigger", "native-select-wrapper", "command-item", "navigation-menu-trigger", "pagination-ellipsis"])
    expect(found.some((row) => row.slot === slot && row.height === 32), `${slot} at 32`).toBe(true)
  const wrong = found.filter((row) => {
    const small = row.height === 28 || (row.height === 32 && !(isMobile && fields.includes(row.slot)))
    return row.width !== (small ? 14 : 16) || row.line !== 1.5
  })
  expect(wrong).toEqual([])
})
