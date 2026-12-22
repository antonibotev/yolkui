// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { itemUrl as cliItemUrl, registryBase } from "@/cli/src/registry"
import { assemble, namesOf } from "@/lib/assemble"
import { buildIndex, buildItem, loadSourceRegistry } from "@/lib/registry"
import { layeredComponents, styleFiles } from "@/lib/style-files"
import { DEFAULT_STYLE, servedStyles, styles } from "@/styles"

const recipe = (body: string) => ({ name: "recipe.ts", source: `const recipe = {\n${body}\n}\n` })

describe("putting a component together", () => {
  it("opens a list into the list around it and keeps the comments", () => {
    const base = `const box = cva(\n  [\n    "flex",\n    "yk-box",\n    "outline-none",\n  ],\n)\n`
    expect(assemble(base, [recipe(`  "yk-box": [\n    // why\n    "h-9",\n    "px-4",\n  ],`)])).toBe(
      `const box = cva(\n  [\n    "flex",\n    // why\n    "h-9",\n    "px-4",\n    "outline-none",\n  ],\n)\n`,
    )
  })

  it("puts the comment above a name over the variant it draws", () => {
    const base = `const sizes = {\n    sm: "yk-box-sm",\n}\n`
    expect(assemble(base, [recipe(`  // small\n  "yk-box-sm": "h-8",`)])).toBe(
      `const sizes = {\n    // small\n    sm: "h-8",\n}\n`,
    )
  })

  it("takes the first recipe that has the name", () => {
    const base = `const box = cn("yk-box", "yk-box-end")`
    const own = recipe(`  "yk-box": "h-11",`)
    const yolk = recipe(`  "yk-box": "h-9",\n  "yk-box-end": "px-4",`)
    expect(assemble(base, [own, yolk])).toBe(`const box = cn("h-11", "px-4")`)
  })

  it("fills a name among classes that stay in the base", () => {
    const base = `const box = <kbd className="flex yk-box select-none yk-box-end" />`
    expect(assemble(base, [recipe(`  "yk-box": ["h-9", "px-4"],\n  "yk-box-end": "[&_svg:not([class*='size-'])]:size-3",`)])).toBe(
      `const box = <kbd className="flex h-9 px-4 select-none [&_svg:not([class*='size-'])]:size-3" />`,
    )
  })

  it("opens a list into the arguments of cn()", () => {
    const base = `cn(\n  "flex",\n  "yk-box",\n  className,\n)\n`
    expect(assemble(base, [recipe(`  "yk-box": [\n    // why\n    "h-9",\n    "px-4",\n  ],`)])).toBe(
      `cn(\n  "flex",\n  // why\n  "h-9",\n  "px-4",\n  className,\n)\n`,
    )
  })

  it("stops at a name without a recipe, and at a recipe for a name the component lacks", () => {
    expect(() => assemble(`cn("yk-box")`, [recipe("")])).toThrow('No recipe has "yk-box"')
    expect(() => assemble(`cn("yk-box")`, [recipe(`  "yk-box": "h-9",\n  "yk-bix": "h-9",`)])).toThrow('no "yk-bix"')
  })
})

describe("the files put together from the layers", () => {
  it.each(Object.entries(styleFiles()))("%s is up to date (npm run styles)", (file, content) => {
    expect(existsSync(file)).toBe(true)
    expect(readFileSync(file, "utf8")).toBe(content)
  })

  it.each(layeredComponents())("%s ships no yk- name in any style", (name) => {
    expect(namesOf(readFileSync(`components/base/${name}.tsx`, "utf8")).length).toBeGreaterThan(0)
    for (const style of [undefined, ...Object.keys(styles)]) {
      for (const file of buildItem(name, style).files!) expect(file.content).not.toMatch(/["'\s]yk-/)
    }
  })

  it.each(layeredComponents())("%s: Yolk has a recipe for every name", (name) => {
    const source = readFileSync(`styles/${DEFAULT_STYLE}/${name}.ts`, "utf8")
    for (const slot of namesOf(readFileSync(`components/base/${name}.tsx`, "utf8"))) expect(source).toContain(`"${slot}":`)
  })
})

it("every component has the two layers, but for the one with no look to change", () => {
  // Aspect Ratio is a ratio and a position: a style has nothing to draw there.
  const files = readdirSync("components/ui").map((file) => file.replace(/\.tsx$/, ""))
  expect(files.filter((name) => !layeredComponents().includes(name))).toEqual(["aspect-ratio"])
})

describe("what stays in the base", () => {
  // A fill, a shadow, a radius or a font in the base is a look no style could change.
  // Invalid, disabled and forced colors stay there, so every style keeps them.
  it.each(layeredComponents())("%s holds no look of its own", (name) => {
    const code = readFileSync(`components/base/${name}.tsx`, "utf8").replace(/\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*$/gm, "")
    const looks = [...code.matchAll(/(?<=["'\s])(\S*:)?-?(bg|shadow|rounded|ring|inset-ring|font|leading|tracking)-[\w[(][^\s"'`]*/g)]
      .map(([match]) => match)
      // Taking a look away (rounded-s-none) joins neighbours in a group, which every style needs.
      .filter((match) => !/invalid|forced-colors|disabled|-none$/.test(match))
    expect(looks).toEqual([])
  })
})

describe.each(Object.keys(styles).filter((name) => name !== DEFAULT_STYLE))("the %s style in the registry", (name) => {
  it("builds every item, with each dependency in the same style", () => {
    for (const { name: item } of loadSourceRegistry().items) {
      for (const url of buildItem(item, name).registryDependencies ?? []) expect(url).toContain(`/r/styles/${name}/`)
    }
    expect(buildIndex(name).items).toHaveLength(buildIndex().items.length)
  })
})

describe("the trial style", () => {
  const button = buildItem("button", "trial").files![0].content

  it("draws Button its own way and leaves what it does alone", () => {
    expect(button).toContain(`default: "rounded-none"`)
    expect(button).toContain(`default: "h-11 gap-2 px-6`)
    for (const kept of ["focus-visible:outline-2", "aria-disabled:not-aria-busy:opacity-60", "forced-colors:border", "data-loading:relative"]) {
      expect(button).toContain(kept)
    }
  })

  it("leaves a component it does not draw exactly as it is", () => {
    expect(buildItem("kbd", "trial").files).toEqual(buildItem("kbd").files)
  })

  it("puts its values in the theme", () => {
    expect(buildItem("theme", "trial").cssVars!.light.primary).toBe("var(--color-emerald-900)")
    expect(buildItem("theme").cssVars!.light.primary).toBe("var(--color-gray-900)")
  })

  it("is not served outside the test pages", () => {
    expect(servedStyles()).not.toContain("trial")
  })
})

// Where Yolk guards every hover and press with "not disabled", so does every other style:
// an inactive control keeps pointer events, and a bare hover: would light it up.
describe("hover and press in every style", () => {
  const bare = (file: string) =>
    readFileSync(file, "utf8")
      .replace(/^\s*\/\/.*$/gm, "")
      .match(/(?<=[\s"])[^\s"]*(?<![\w-])(hover|active):[^\s"]+/g)
      ?.filter((match) => !/not-(aria|data)-disabled/.test(match)) ?? []
  const recipes = readdirSync("styles", { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => readdirSync(`styles/${entry.name}`).map((file) => [entry.name, file] as const))
    .filter(([, file]) => bare(`styles/${DEFAULT_STYLE}/${file}`).length === 0)

  it("Yolk's Button is among the guarded ones", () => {
    expect(recipes).toContainEqual([DEFAULT_STYLE, "button.ts"])
  })

  it.each(recipes)("%s/%s guards them", (style, file) => {
    expect(bare(`styles/${style}/${file}`)).toEqual([])
  })
})

describe("the CLI with a style", () => {
  it("reads every item from the style's own address", () => {
    const base = registryBase(undefined, "trial")
    expect(base).toBe("https://yolkui.com/r/styles/trial")
    expect(cliItemUrl("https://yolkui.com/r/styles/trial/utils.json", base)).toBe(`${base}/utils.json`)
    expect(cliItemUrl("https://yolkui.com/r/styles/trial/utils.json", registryBase("http://localhost:3100/r", "trial"))).toBe(
      "http://localhost:3100/r/styles/trial/utils.json",
    )
  })
})
