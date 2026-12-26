import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

// Every glyph a component draws is one of Lucide's, copied into the file so it
// installs with no icon package. This reads the installed lucide-react and fails
// when a glyph drifts from Lucide's shape, so an icon a project adds from Lucide
// always matches ours.

type Node = string // "tag a=1 b=2", attributes sorted

const iconsDir = join(process.cwd(), "node_modules/lucide-react/dist/esm/icons")
const lucide = new Map<string, Node[]>()
for (const file of readdirSync(iconsDir)) {
  if (!file.endsWith(".mjs")) continue
  const source = readFileSync(join(iconsDir, file), "utf8")
  const match = source.match(/const __iconData = (\{[\s\S]*?\n\});/)
  if (!match) continue
  const data = new Function(`return ${match[1]}`)() as { name: string; node: [string, Record<string, string>][] }
  lucide.set(
    data.name,
    data.node.map(([tag, attrs]) => canonical(tag, Object.entries(attrs).filter(([k]) => k !== "key"))),
  )
}
const lucidePaths = new Set([...lucide.values()].flat().filter((n) => n.startsWith("path ")))

function canonical(tag: string, attrs: [string, string][]): Node {
  return [tag, ...attrs.sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`)].join(" ")
}

const shapeTag = /<(path|circle|line|rect|polyline|polygon|ellipse)\b([^>]*?)\/>/g
const literalAttr = /([a-zA-Z][\w-]*)="([^"]*)"/g

function shapes(markup: string): Node[] {
  const out: Node[] = []
  for (const [, tag, attrs] of markup.matchAll(shapeTag)) {
    if (attrs.includes("{")) continue // a dynamic d, checked with the literals below
    out.push(canonical(tag, [...attrs.matchAll(literalAttr)].map(([, k, v]) => [k, v] as [string, string])))
  }
  return out
}

function sameSet(a: Node[], b: Node[]) {
  return a.length === b.length && [...a].sort().join("|") === [...b].sort().join("|")
}

const uiDir = join(process.cwd(), "components/ui")
const files = readdirSync(uiDir)
  .filter((f) => f.endsWith(".tsx"))
  // Its svg is the chart itself, drawn from data, and holds no glyph.
  .filter((f) => f !== "sparkline.tsx")
  .map((f) => ({ name: f, source: readFileSync(join(uiDir, f), "utf8") }))
  .filter(({ source }) => source.includes("<svg"))

describe("component glyphs are Lucide's", () => {
  it("finds Lucide in node_modules", () => {
    expect(lucide.size).toBeGreaterThan(1000)
    expect(lucide.get("check")).toEqual(["path d=M20 6 9 17l-5-5"])
  })

  it.each(files)("$name draws on Lucide's 24 grid", ({ source }) => {
    const viewBoxes = [...source.matchAll(/viewBox(?:=|: )"([^"]+)"/g)].map((m) => m[1])
    expect(viewBoxes.length).toBeGreaterThan(0)
    for (const v of viewBoxes) expect(v).toBe("0 0 24 24")
    expect(source).toContain("Lucide's shapes (lucide.dev, ISC License)")
  })

  it.each(files)("each glyph in $name is a whole Lucide icon", ({ source }) => {
    const blocks = [...source.matchAll(/<svg\b[\s\S]*?<\/svg>/g)].map((m) => m[0])
    for (const block of blocks) {
      // A glyph that switches between two icons (the password eye) holds each in a fragment.
      const groups = block.includes("<>") ? [...block.matchAll(/<>([\s\S]*?)<\/>/g)].map((m) => m[1]) : [block]
      for (const group of groups) {
        const drawn = shapes(group)
        if (drawn.length === 0) continue
        const name = [...lucide].find(([, nodes]) => sameSet(nodes, drawn))?.[0]
        expect(name, `not a Lucide icon:\n${drawn.join("\n")}`).toBeDefined()
      }
    }
  })

  it.each(files)("path data passed in from code in $name is Lucide's", ({ source }) => {
    // Chevrons chosen at runtime (Calendar's orientation, Pagination's arrows).
    const literals = [...source.matchAll(/"([mM]-?[\d.]+[ ,]-?[\d.][^"]*)"/g)].map((m) => m[1])
    for (const d of literals) expect(lucidePaths.has(`path d=${d}`), d).toBe(true)
  })
})
