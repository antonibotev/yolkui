// Every component page has the same skeleton: demo, Installation, Usage (when to
// use it and the shortest code), Composition (when it has parts), Examples (RTL
// last), API Reference, Accessibility with Keyboard. The page template renders it;
// this checks the content has every piece, so no page ships with one missing.
import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { componentContent } from "@/lib/docs-content"
import { docsGroups } from "@/lib/docs-nav"

const components = docsGroups
  .flatMap((group) => group.pages)
  .filter((page) => page.href.startsWith("/docs/components/"))
  .map((page) => page.href.split("/").pop()!)

// Nothing to press: a picture, a label or a frame, so no Keyboard table.
const noKeyboard = new Set(["avatar", "badge", "card", "label", "progress", "field", "separator", "skeleton", "spinner", "kbd", "aspect-ratio", "empty", "item", "meter", "table", "timeline", "donut-chart", "sparkline"])

// Separate controls in one file (Input, PasswordInput, SearchInput, FileInput), not parts of one.
const noParts = new Set(["input"])

// The names a component file exports (its parts).
function partsOf(name: string) {
  const source = readFileSync(`components/ui/${name}.tsx`, "utf8")
  const exported = [...source.matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(","))
  return exported.map((part) => part.trim()).filter((part) => /^[A-Z]/.test(part) && !part.startsWith("type "))
}

describe.each(components)("%s page", (name) => {
  const content = componentContent[name]

  it("has content", () => {
    expect(content).toBeDefined()
  })
  if (!content) return
  const ids = content.sections.map((section) => section.id)
  // A section with a live example; one without is a note under Usage.
  const examples = content.sections.filter((section) => section.example && !["usage", "api", "accessibility"].includes(section.id))

  it("says when to use it and shows the import and the shortest code", () => {
    expect(content.usage?.when, "usage.when").toBeTruthy()
    expect(content.usage?.code, "usage.code").toMatch(/^import /)
  })

  it("shows its parts as a tree when it has several", () => {
    if (!noParts.has(name) && partsOf(name).length >= 3) expect(content.composition, `${partsOf(name).join(", ")}`).toBeTruthy()
  })

  it("has examples, RTL last", () => {
    expect(examples.length).toBeGreaterThan(0)
    if (ids.includes("rtl")) expect(examples.at(-1)?.id).toBe("rtl")
  })

  it("ends with API Reference, then Accessibility", () => {
    expect(ids.at(-2)).toBe("api")
    expect(content.sections.at(-2)?.table, "api table").toBeDefined()
    expect(ids.at(-1)).toBe("accessibility")
  })

  it("lists its keys", () => {
    if (!noKeyboard.has(name)) expect(content.keyboard?.length, "keyboard").toBeGreaterThan(0)
  })

  it("has no section twice", () => {
    expect(new Set(ids).size).toBe(ids.length)
  })
})
