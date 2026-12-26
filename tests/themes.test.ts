// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { itemUrl as cliItemUrl, registryBase } from "@/cli/src/registry"
import { assemble, namesOf } from "@/lib/assemble"
import { buildIndex, buildItem, loadSourceRegistry } from "@/lib/registry"
import { layeredComponents, themeFiles } from "@/lib/theme-files"
import { DEFAULT_THEME, servedThemes, themes } from "@/themes"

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
  it.each(Object.entries(themeFiles()))("%s is up to date (npm run themes)", (file, content) => {
    expect(existsSync(file)).toBe(true)
    expect(readFileSync(file, "utf8")).toBe(content)
  })

  it.each(layeredComponents())("%s ships no yk- name in any theme", (name) => {
    expect(namesOf(readFileSync(`components/base/${name}.tsx`, "utf8")).length).toBeGreaterThan(0)
    for (const theme of [undefined, ...Object.keys(themes)]) {
      for (const file of buildItem(name, theme).files!) expect(file.content).not.toMatch(/["'\s]yk-/)
    }
  })

  it.each(layeredComponents())("%s: the default theme has a recipe for every name", (name) => {
    const source = readFileSync(`themes/${DEFAULT_THEME}/${name}.ts`, "utf8")
    for (const slot of namesOf(readFileSync(`components/base/${name}.tsx`, "utf8"))) expect(source).toContain(`"${slot}":`)
  })
})

it("every component has the two layers, but for the two with no look to change", () => {
  // Aspect Ratio is a ratio and a position, and Area Chart is Line Chart with a fill: a theme has nothing to draw there.
  const files = readdirSync("components/ui").map((file) => file.replace(/\.tsx$/, ""))
  expect(files.filter((name) => !layeredComponents().includes(name))).toEqual(["area-chart", "aspect-ratio"])
})

describe("what stays in the base", () => {
  // A fill, a shadow, a radius or a font in the base is a look no theme could change.
  // Invalid, disabled and forced colors stay there, so every theme keeps them.
  it.each(layeredComponents())("%s holds no look of its own", (name) => {
    const code = readFileSync(`components/base/${name}.tsx`, "utf8").replace(/\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*$/gm, "")
    const looks = [...code.matchAll(/(?<=["'\s])(\S*:)?-?(bg|shadow|rounded|ring|inset-ring|font|leading|tracking)-[\w[(][^\s"'`]*/g)]
      .map(([match]) => match)
      // Taking a look away (rounded-s-none) joins neighbours in a group, which every theme needs.
      .filter((match) => !/invalid|forced-colors|disabled|-none$/.test(match))
    expect(looks).toEqual([])
  })
})

describe.each(Object.keys(themes).filter((name) => name !== DEFAULT_THEME))("the %s theme in the registry", (name) => {
  it("builds every item, with each dependency in the same theme", () => {
    for (const { name: item } of loadSourceRegistry().items) {
      for (const url of buildItem(item, name).registryDependencies ?? []) expect(url).toContain(`/r/themes/${name}/`)
    }
    expect(buildIndex(name).items).toHaveLength(buildIndex().items.length)
  })
})

describe("the trial theme", () => {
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
    expect(servedThemes()).not.toContain("trial")
  })
})

// Where the default theme guards every hover and press with "not disabled", so does every other theme:
// an inactive control keeps pointer events, and a bare hover: would light it up.
describe("hover and press in every theme", () => {
  const bare = (file: string) =>
    readFileSync(file, "utf8")
      .replace(/^\s*\/\/.*$/gm, "")
      .match(/(?<=[\s"])[^\s"]*(?<![\w-])(hover|active):[^\s"]+/g)
      ?.filter((match) => !/not-(aria|data)-disabled/.test(match)) ?? []
  const recipes = readdirSync("themes", { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => readdirSync(`themes/${entry.name}`).map((file) => [entry.name, file] as const))
    .filter(([, file]) => bare(`themes/${DEFAULT_THEME}/${file}`).length === 0)

  it("the default's Button is among the guarded ones", () => {
    expect(recipes).toContainEqual([DEFAULT_THEME, "button.ts"])
  })

  it.each(recipes)("%s/%s guards them", (theme, file) => {
    expect(bare(`themes/${theme}/${file}`)).toEqual([])
  })
})

describe("the CLI with a theme", () => {
  it("reads every item from the theme's own address", () => {
    const base = registryBase(undefined, "trial")
    expect(base).toBe("https://yolkui.com/r/themes/trial")
    expect(cliItemUrl("https://yolkui.com/r/themes/trial/utils.json", base)).toBe(`${base}/utils.json`)
    expect(cliItemUrl("https://yolkui.com/r/themes/trial/utils.json", registryBase("http://localhost:3100/r", "trial"))).toBe(
      "http://localhost:3100/r/themes/trial/utils.json",
    )
  })
})
