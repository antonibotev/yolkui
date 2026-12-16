import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { themeContrast, themeCss, themeGroups } from "@/lib/docs-theme"

// The Theming page's colour tables are written by hand; these keep them in step with
// app/globals.css, so a renamed, removed or new pair never goes unnoticed.

const css = readFileSync("app/globals.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
const rootBody = css.slice(css.indexOf("{", css.indexOf("\n:root,")), css.indexOf("\n}", css.indexOf("\n:root,")))
const defined = new Set([...rootBody.matchAll(/(--[\w-]+):/g)].map(([, name]) => name))
const listed = themeGroups.flatMap((g) => g.tokens.flatMap((t) => [t.token, t.foreground].filter(Boolean)))

describe("Theming page tokens", () => {
  it("lists only tokens that globals.css defines", () => {
    expect(listed.filter((name) => !defined.has(name!))).toEqual([])
  })

  it("lists every fill and text pair", () => {
    const pairs = [...defined].filter((name) => defined.has(`${name}-foreground`))
    expect(pairs.filter((name) => !listed.includes(name))).toEqual([])
  })

  it("shows a contrast that meets its target for every pair, in both themes", () => {
    const contrast = themeContrast()
    for (const { token, foreground } of themeGroups.flatMap((g) => g.tokens)) {
      if (!foreground) continue
      for (const theme of ["light", "dark"] as const) {
        const c = contrast[token][theme]
        expect(c, `${token} ${theme}`).not.toBeNull()
        expect(c!.value, `${token} ${theme}`).toBeGreaterThanOrEqual(c!.needed)
      }
    }
  })

  it("shows the full theme without comments", () => {
    expect(themeCss()).not.toMatch(/\/\*/)
    expect(themeCss()).toContain("--primary:")
  })
})
