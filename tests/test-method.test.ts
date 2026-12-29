// A component counts as tested only when every step of the method has its file:
// the behaviour list (unit tests), the screen reader phrases, the WAI-ARIA lines,
// the props, the browser specs, axe and ARIA snapshots in the browser, a kitchen
// sink, and the @enhancement tag on behaviour past the pattern. This fails when a
// component in `done` is missing one of them.
import { existsSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { linesOf, patternsOf } from "./apg-coverage"

/** Components through every step. A component joins when its last step lands. */
const done = ["accordion", "alert", "alert-dialog", "area-chart", "aspect-ratio", "autocomplete", "avatar", "badge", "bar-chart", "bar-list", "breadcrumb", "button", "button-group", "calendar", "card", "carousel", "chart", "checkbox", "code-block", "collapsible", "color-picker", "combobox", "command", "context-menu", "date-input", "date-picker", "dialog", "donut-chart", "drawer", "dropdown-menu", "empty", "field", "hover-card", "image-cropper", "input", "input-group", "input-otp", "item", "kbd", "label", "line-chart", "listbox", "menubar", "meter", "native-select", "navigation-menu", "number-field", "pagination", "popover", "progress", "radar-chart", "radio-group", "rating", "resizable", "scatter-chart", "scroll-area", "segmented-control", "select", "separator", "sheet", "sidebar", "skeleton", "slider", "sparkline", "spinner", "switch", "table", "tabs", "textarea", "timeline", "toast", "toggle", "toggle-group", "token-input", "toolbar", "tooltip", "tree"]

const read = (file: string) => (existsSync(file) ? readFileSync(file, "utf8") : "")

/** The text of one component's entry in a coverage table (`  name: {` up to the next entry). */
function entry(file: string, name: string) {
  const source = read(file)
  // A key with a dash is quoted ("alert-dialog": {).
  const start = Math.max(source.indexOf(`\n  ${name}: {`), source.indexOf(`\n  "${name}": {`))
  if (start === -1) return null
  const next = source.slice(start + 1).search(/\n {2}"?[a-z-]+"?: \{/)
  return next === -1 ? source.slice(start) : source.slice(start, start + 1 + next)
}

describe("every step of the test method is done", () => {
  for (const name of done) {
    describe(name, () => {
      const files = [
        `tests/${name}.test.tsx`,
        `tests/${name}.sr.test.tsx`,
        `e2e/${name}.spec.ts`,
        `e2e/${name}.a11y.spec.ts`,
        `e2e/${name}.kitchen-sink.spec.ts`,
        `app/fixtures/${name}/kitchen-sink/page.tsx`,
      ]

      it("has its unit, screen reader, browser, accessibility and kitchen sink files", () => {
        expect(files.filter((file) => !existsSync(file))).toEqual([])
      })

      it("maps every WAI-ARIA line, or has no pattern", () => {
        if (!Array.isArray(patternsOf[name])) return
        expect(linesOf[name], "no lines in tests/apg-coverage.ts").toBeDefined()
      })

      it("shows every prop in an example or skips it with a reason, owing none", () => {
        const props = entry("tests/props-coverage.test.ts", name)
        expect(props, "no entry in tests/props-coverage.test.ts").not.toBeNull()
        expect(props).not.toMatch(/\bowed:/)
      })

      it("runs axe in both modes and keeps ARIA snapshots in the browser", () => {
        const a11y = read(`e2e/${name}.a11y.spec.ts`)
        expect(a11y).toContain("AxeBuilder")
        expect(a11y).toMatch(/"dark"/)
        expect(a11y).toContain("toMatchAriaSnapshot(`")
      })

      it("tags behaviour past the pattern @enhancement", () => {
        const tagged = [`tests/${name}.test.tsx`, `e2e/${name}.spec.ts`].some((file) => read(file).includes('"@enhancement"'))
        expect(tagged).toBe(true)
      })
    })
  }
})
