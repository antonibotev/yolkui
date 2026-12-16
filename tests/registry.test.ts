// @vitest-environment node
import { readdirSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { buildIndex, buildItem, itemUrl, loadSourceRegistry, themeCssVars } from "@/lib/registry"

const registry = loadSourceRegistry()
const names = registry.items.map((item) => item.name)

describe("registry", () => {
  it("ships every file in components/ui", () => {
    const shipped = registry.items.flatMap((item) => item.files?.map((file) => file.path) ?? [])
    for (const file of readdirSync("components/ui")) {
      expect(shipped).toContain(`components/ui/${file}`)
    }
  })

  it("has unique names", () => {
    expect(new Set(names).size).toBe(names.length)
  })

  it.each(names)("builds %s", (name) => {
    // Throws on an import no item ships, a relative import or a package missing
    // from package.json.
    const item = buildItem(name)
    for (const dependency of item.registryDependencies ?? []) {
      expect(dependency).toMatch(/^https:\/\/.+\/r\/[\w-]+\.json$/)
      const target = dependency.split("/").pop()!.replace(".json", "")
      expect(names).toContain(target)
    }
    for (const file of item.files ?? []) expect(file.content.length).toBeGreaterThan(0)
  })

  it("derives dependencies from imports", () => {
    const input = buildItem("input")
    expect(input.registryDependencies).toEqual(
      expect.arrayContaining([itemUrl("input-group"), itemUrl("utils"), itemUrl("theme")]),
    )
    expect(buildItem("button").dependencies).toEqual(
      expect.arrayContaining([expect.stringMatching(/^@base-ui\/react@/)]),
    )
    expect(buildItem("utils").registryDependencies).toBeUndefined()
  })

  it("reads both themes and the @theme mapping from globals.css", () => {
    const { theme, light, dark } = themeCssVars()
    expect(light.primary).toBe("var(--color-gray-900)")
    expect(dark.primary).toBe("var(--color-gray-50)")
    expect(light.radius).toBe("0.5rem")
    expect(theme["color-primary"]).toBe("var(--primary)")
    expect(theme["shadow-soft"]).not.toMatch(/\n|\/\*/)
    // The site's fonts stay on the site.
    expect(theme["font-sans"]).toBeUndefined()
    // Every token a component maps is defined in the light theme.
    for (const value of Object.values(theme)) {
      for (const [, name] of value.matchAll(/var\(--([\w-]+)\)/g)) {
        const tailwind = /^(color|text|font-weight|tracking|radius)-|^radius$/.test(name)
        if (!tailwind) expect(light, name).toHaveProperty(name)
      }
    }
  })

  it("ships the mono overline role whole: regular weight, 0.06em, the mono face and capitals", () => {
    const item = buildItem("theme")
    expect(item.cssVars?.theme?.["text-overline-mono--font-weight"]).toBe("var(--font-weight-normal)")
    expect(item.cssVars?.theme?.["text-overline-mono--letter-spacing"]).toBe("0.06em")
    expect(item.css?.["@utility text-overline-mono"]).toEqual({ "font-family": "var(--font-mono)", "text-transform": "uppercase" })
    // The sans overline keeps its own weight and case.
    expect(item.cssVars?.theme?.["text-overline--font-weight"]).toBe("var(--font-weight-semibold)")
  })

  it("lists every item in the index without contents", () => {
    const index = buildIndex()
    expect(index.items.map((item) => item.name)).toEqual(names)
    expect(JSON.stringify(index)).not.toContain('"content"')
  })
})
