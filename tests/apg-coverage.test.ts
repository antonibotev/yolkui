// Every line of a component's WAI-ARIA APG patterns is tested or skipped with a reason
// (the map is in tests/apg-coverage.ts). A line nobody mapped fails here, so does a
// mapped line the W3C has since changed or removed, a test that no longer exists, and
// a component with no decision on its pattern.
import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { apgLines, linesOf, patternsOf } from "./apg-coverage"

describe("every component has a decision on its WAI-ARIA pattern", () => {
  it("names the patterns of each component in components/ui, or why it has none", () => {
    const components = readdirSync("components/ui").map((file) => file.replace(/\.tsx$/, ""))
    expect(components.filter((name) => !(name in patternsOf))).toEqual([])
    expect(Object.keys(patternsOf).filter((name) => !components.includes(name))).toEqual([])
  })

  it("reads lines from every pattern page it names", () => {
    const named = new Set(Object.values(patternsOf).flatMap((patterns) => (Array.isArray(patterns) ? patterns : [])))
    for (const pattern of named) expect(apgLines(pattern).length, pattern).toBeGreaterThan(1)
  })
})

describe("every line of the WAI-ARIA pattern is tested or skipped with a reason", () => {
  for (const [name, lines] of Object.entries(linesOf)) {
    it(name, () => {
      const patterns = patternsOf[name]
      if (!Array.isArray(patterns)) throw new Error(`${name}: lines mapped but no pattern named`)
      const apg = patterns.flatMap(apgLines)
      expect(new Set(apg).size, `${name}: two lines read the same`).toBe(apg.length)
      expect(apg.filter((line) => !(line in lines)), `${name}: APG lines with no test and no reason`).toEqual([])
      expect(Object.keys(lines).filter((line) => !apg.includes(line)), `${name}: mapped lines the APG page no longer has`).toEqual([])
      const missing = Object.values(lines)
        .flatMap((covered) => ("tests" in covered ? covered.tests : []))
        .filter(([file, title]) => !readFileSync(file, "utf8").includes(JSON.stringify(title)))
      expect(missing, `${name}: tests named here that do not exist`).toEqual([])
    })
  }
})
