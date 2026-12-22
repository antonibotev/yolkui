import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

import { assemble } from "@/lib/assemble"
import { DEFAULT_THEME, themes } from "@/themes"

/**
 * Builds the registry served at /r/<name>.json from registry.json, the component
 * files and app/globals.css. The format is the public registry-item schema, so
 * our CLI and other registry clients read the same files.
 *
 * Nothing is listed twice: dependencies come from each file's imports, file
 * contents and tokens are read from the source, so the registry cannot drift
 * from what the playground runs.
 */

/** Override with REGISTRY_URL to try installs against a local server. */
export const REGISTRY_URL = process.env.REGISTRY_URL ?? "https://yolkui.com/r"

const ROOT = process.cwd()

const ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json"
const REGISTRY_SCHEMA = "https://ui.shadcn.com/schema/registry.json"

/** Site-only theme entries: the fonts are the site's own (next/font). */
const SITE_ONLY_THEME_VARS = new Set(["font-sans", "font-mono"])

/** Imports every React project already has. */
const IMPLICIT_PACKAGES = new Set(["react", "react-dom"])

type FileType = "registry:ui" | "registry:lib"

interface SourceItem {
  name: string
  type: "registry:ui" | "registry:lib" | "registry:theme"
  title: string
  description: string
  files?: { path: string; type: FileType }[]
}

interface SourceRegistry {
  name: string
  homepage: string
  items: SourceItem[]
}

export interface RegistryItem {
  $schema: string
  name: string
  type: SourceItem["type"]
  title: string
  description: string
  dependencies?: string[]
  registryDependencies?: string[]
  files?: { path: string; type: FileType; content: string }[]
  cssVars?: {
    theme: Record<string, string>
    light: Record<string, string>
    dark: Record<string, string>
  }
  css?: Record<string, unknown>
}

function read(file: string) {
  // Read at build time only (every /r route is static), so keep the whole project
  // out of the server trace.
  return readFileSync(path.join(/*turbopackIgnore: true*/ ROOT, file), "utf8")
}

function exists(file: string) {
  return existsSync(path.join(/*turbopackIgnore: true*/ ROOT, file))
}

export function loadSourceRegistry(): SourceRegistry {
  return JSON.parse(read("registry.json"))
}

export function itemUrl(name: string, theme?: string) {
  return theme ? `${REGISTRY_URL}/themes/${theme}/${name}.json` : `${REGISTRY_URL}/${name}.json`
}

function themeOf(name?: string) {
  if (!name) return undefined
  if (!Object.hasOwn(themes, name)) throw new Error(`Unknown theme: ${name}`)
  return themes[name]
}

/** A component put together from its base and a theme's recipe, or null while it has no base of its own. */
export function assembled(name: string, theme = DEFAULT_THEME) {
  const base = `components/base/${name}.tsx`
  if (!exists(base)) return null
  const recipes = [...new Set([theme, DEFAULT_THEME])]
    .map((entry) => `themes/${entry}/${name}.ts`)
    .filter(exists)
    .map((file) => ({ name: file, source: read(file) }))
  return assemble(read(base), recipes)
}

/** Every module a file imports, type-only imports included. */
export function importsOf(source: string) {
  const specifiers = new Set<string>()
  for (const match of source.matchAll(/(?:from|import)\s*["']([^"']+)["']/g)) {
    specifiers.add(match[1])
  }
  return [...specifiers]
}

/** "@base-ui/react/button" → "@base-ui/react", "clsx" → "clsx". */
function packageName(specifier: string) {
  const parts = specifier.split("/")
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]
}

function packageVersions(): Record<string, string> {
  const pkg = JSON.parse(read("package.json"))
  return { ...pkg.devDependencies, ...pkg.dependencies }
}

/** The item that owns a file, by its path without extension ("components/ui/button"). */
function ownerIndex(registry: SourceRegistry) {
  const owners = new Map<string, string>()
  for (const item of registry.items) {
    for (const file of item.files ?? []) {
      owners.set(file.path.replace(/\.tsx?$/, ""), item.name)
    }
  }
  return owners
}

/** Strip comments, then read `--name: value;` pairs from a block body. */
function declarations(body: string) {
  const vars: Record<string, string> = {}
  const clean = body.replace(/\/\*[\s\S]*?\*\//g, "")
  for (const statement of clean.split(";")) {
    const match = statement.match(/^\s*--([\w-]+)\s*:\s*([\s\S]+?)\s*$/)
    if (match) vars[match[1]] = match[2].replace(/\s+/g, " ")
  }
  return vars
}

/** The body of the first block whose prelude matches, braces balanced. */
function block(css: string, prelude: RegExp) {
  const start = css.search(prelude)
  if (start === -1) throw new Error(`globals.css: no block matching ${prelude}`)
  const open = css.indexOf("{", start)
  let depth = 0
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++
    else if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i)
  }
  throw new Error(`globals.css: unclosed block ${prelude}`)
}

export function themeCssVars() {
  const css = read("app/globals.css")
  const theme = declarations(block(css, /^@theme inline\s*\{/m))
  for (const name of SITE_ONLY_THEME_VARS) delete theme[name]
  return {
    theme,
    light: declarations(block(css, /^:root,\s*\[data-mode="light"\]\s*\{/m)),
    dark: declarations(block(css, /^\.dark,\s*\[data-mode="dark"\]\s*\{/m)),
  }
}

// The theme's own utilities (`@utility name { prop: value; }` in globals.css), so a
// role whose case or other property cannot ride on a token, like text-overline-mono's
// face and capitals, reaches an installed project too.
function themeUtilities() {
  const css = read("app/globals.css")
  const utilities: Record<string, Record<string, string>> = {}
  for (const [, name, body] of css.matchAll(/^@utility ([\w-]+) \{([^}]*)\}/gm)) {
    const declarations: Record<string, string> = {}
    for (const line of body.split(";")) {
      const [property, ...value] = line.split(":")
      if (property.trim() && value.length) declarations[property.trim()] = value.join(":").trim()
    }
    utilities[`@utility ${name}`] = declarations
  }
  return utilities
}

export function buildItem(name: string, theme?: string): RegistryItem {
  const registry = loadSourceRegistry()
  const item = registry.items.find((entry) => entry.name === name)
  if (!item) throw new Error(`Unknown registry item: ${name}`)

  const base = {
    $schema: ITEM_SCHEMA,
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
  }

  if (item.type === "registry:theme") {
    const vars = themeCssVars()
    const tokens = themeOf(theme)?.tokens
    return {
      ...base,
      cssVars: {
        theme: { ...vars.theme, ...tokens?.theme },
        light: { ...vars.light, ...tokens?.light },
        dark: { ...vars.dark, ...tokens?.dark },
      },
      css: {
        ...themeUtilities(),
        "@layer base": {
          "*": { "@apply border-border outline-ring": {} },
          body: { "@apply bg-background text-foreground": {} },
        },
      },
    }
  }

  const owners = ownerIndex(registry)
  const versions = packageVersions()
  const dependencies = new Set<string>()
  // Every component reads the tokens.
  const registryDependencies = new Set<string>(
    item.type === "registry:ui" ? [itemUrl("theme", theme)] : [],
  )

  const files = (item.files ?? []).map((file) => {
    // The default theme's files are on disk as the site runs them; a test keeps them equal to their recipes.
    const content = (theme && assembled(item.name, theme)) || read(file.path)
    for (const specifier of importsOf(content)) {
      if (specifier.startsWith("@/")) {
        const owner = owners.get(specifier.slice(2))
        if (!owner) {
          throw new Error(`${file.path} imports ${specifier}, which no registry item ships`)
        }
        if (owner !== item.name) registryDependencies.add(itemUrl(owner, theme))
      } else if (specifier.startsWith(".")) {
        throw new Error(`${file.path}: use the @/ alias, not a relative import (${specifier})`)
      } else {
        const pkg = packageName(specifier)
        if (IMPLICIT_PACKAGES.has(pkg)) continue
        const version = versions[pkg]
        if (!version) throw new Error(`${file.path} imports ${pkg}, missing from package.json`)
        dependencies.add(`${pkg}@${version}`)
      }
    }
    return { path: file.path, type: file.type, content }
  })

  return {
    ...base,
    ...(dependencies.size ? { dependencies: [...dependencies].sort() } : {}),
    ...(registryDependencies.size ? { registryDependencies: [...registryDependencies].sort() } : {}),
    files,
  }
}

/** The index at /r/registry.json: every item without file contents. */
export function buildIndex(theme?: string) {
  const registry = loadSourceRegistry()
  return {
    $schema: REGISTRY_SCHEMA,
    name: registry.name,
    homepage: registry.homepage,
    items: registry.items.map((entry) => {
      const { name, type, title, description, dependencies, registryDependencies, files } =
        buildItem(entry.name, theme)
      return {
        name,
        type,
        title,
        description,
        ...(dependencies ? { dependencies } : {}),
        ...(registryDependencies ? { registryDependencies } : {}),
        ...(files ? { files: files.map(({ path, type }) => ({ path, type })) } : {}),
      }
    }),
  }
}
