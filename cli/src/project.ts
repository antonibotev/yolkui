import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"

import { importsTailwind } from "./css.js"

/**
 * components.json, the shared config file: the same file and schema other
 * registry CLIs read, so a project keeps one set of paths.
 */
export interface Config {
  $schema?: string
  style: string
  rsc: boolean
  tsx: boolean
  tailwind: {
    config: string
    css: string
    baseColor: string
    cssVariables: boolean
    prefix?: string
  }
  iconLibrary?: string
  aliases: {
    components: string
    utils: string
    ui?: string
    lib?: string
    hooks?: string
  }
  [key: string]: unknown
}

export const CONFIG_FILE = "components.json"
/** What components.json has no field for: shadcn's CLI reads that file too. */
export const STYLE_FILE = "yolkui.json"

export class CliError extends Error {}

export function readJson<T>(file: string): T {
  return JSON.parse(stripJsonComments(readFileSync(file, "utf8"))) as T
}

/** tsconfig.json allows comments and trailing commas. */
export function stripJsonComments(text: string) {
  let out = ""
  let inString = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (inString) {
      out += char
      if (char === "\\") out += text[++i] ?? ""
      else if (char === '"') inString = false
    } else if (char === '"') {
      inString = true
      out += char
    } else if (char === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") i++
      out += "\n"
    } else if (char === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2)
      i = end === -1 ? text.length : end + 1
    } else {
      out += char
    }
  }
  return out.replace(/,(\s*[}\]])/g, "$1")
}

export function readConfig(cwd: string): Config | null {
  const file = path.join(cwd, CONFIG_FILE)
  if (!existsSync(file)) return null
  try {
    return readJson<Config>(file)
  } catch {
    throw new CliError(`${CONFIG_FILE} is not valid JSON.`)
  }
}

/** The style a project chose, if it did. */
export function readStyle(cwd: string): string | undefined {
  const file = path.join(cwd, STYLE_FILE)
  if (!existsSync(file)) return undefined
  try {
    const { style } = readJson<{ style?: unknown }>(file)
    return typeof style === "string" ? style : undefined
  } catch {
    throw new CliError(`${STYLE_FILE} is not valid JSON.`)
  }
}

interface PackageJson {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

export function readPackageJson(cwd: string): PackageJson | null {
  const file = path.join(cwd, "package.json")
  return existsSync(file) ? readJson<PackageJson>(file) : null
}

export function allDependencies(pkg: PackageJson | null) {
  return { ...pkg?.devDependencies, ...pkg?.dependencies }
}

/** The installed Tailwind major version, or the one package.json asks for. */
export function tailwindMajor(cwd: string, pkg: PackageJson | null) {
  const installed = path.join(cwd, "node_modules", "tailwindcss", "package.json")
  if (existsSync(installed)) {
    const version = readJson<{ version: string }>(installed).version
    return Number(version.split(".")[0])
  }
  const range = allDependencies(pkg).tailwindcss
  const match = range?.match(/(\d+)/)
  return match ? Number(match[1]) : null
}

interface PathMap {
  /** "@/" */
  prefix: string
  /** Absolute directory the prefix points at. */
  dir: string
}

/** Path aliases from tsconfig.json (or jsconfig.json), "@/*" → "./src/*". */
export function pathAliases(cwd: string): PathMap[] {
  for (const name of ["tsconfig.json", "jsconfig.json"]) {
    const file = path.join(cwd, name)
    if (!existsSync(file)) continue
    const maps = aliasesFrom(file, new Set())
    if (maps.length) return maps
  }
  return []
}

interface TsConfig {
  extends?: string | string[]
  compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> }
  references?: { path: string }[]
}

function aliasesFrom(file: string, seen: Set<string>): PathMap[] {
  if (seen.has(file) || !existsSync(file)) return []
  seen.add(file)
  let config: TsConfig
  try {
    config = readJson<TsConfig>(file)
  } catch {
    return []
  }
  const dir = path.dirname(file)
  const paths = config.compilerOptions?.paths
  if (paths) {
    const base = path.resolve(dir, config.compilerOptions?.baseUrl ?? ".")
    const maps: PathMap[] = []
    for (const [key, targets] of Object.entries(paths)) {
      if (!key.endsWith("/*") || !targets[0]?.endsWith("/*")) continue
      maps.push({ prefix: key.slice(0, -1), dir: path.resolve(base, targets[0].slice(0, -2)) })
    }
    if (maps.length) return maps
  }
  // Vite projects keep paths in tsconfig.app.json, referenced from tsconfig.json.
  for (const reference of config.references ?? []) {
    let target = path.resolve(dir, reference.path)
    if (!target.endsWith(".json")) target = path.join(target, "tsconfig.json")
    const maps = aliasesFrom(target, seen)
    if (maps.length) return maps
  }
  const parents = typeof config.extends === "string" ? [config.extends] : (config.extends ?? [])
  for (const parent of parents) {
    if (!parent.startsWith(".")) continue
    const target = path.resolve(dir, parent.endsWith(".json") ? parent : `${parent}.json`)
    const maps = aliasesFrom(target, seen)
    if (maps.length) return maps
  }
  return []
}

const CSS_CANDIDATES = [
  "app/globals.css",
  "src/app/globals.css",
  "styles/globals.css",
  "src/styles/globals.css",
  "src/index.css",
  "src/globals.css",
  "src/styles.css",
  "app/app.css",
  "app/tailwind.css",
  "src/app.css",
]

const SKIP_DIRS = new Set(["node_modules", ".git", ".next", "dist", "build", "out", ".turbo", ".vercel"])

/** The CSS file that imports Tailwind, relative to cwd. */
export function findTailwindCss(cwd: string): string | null {
  for (const candidate of CSS_CANDIDATES) {
    const file = path.join(cwd, candidate)
    if (existsSync(file) && importsTailwind(readFileSync(file, "utf8"))) return candidate
  }
  const found: string[] = []
  const walk = (dir: string, depth: number) => {
    if (depth > 4) return
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name) && !entry.name.startsWith(".")) walk(path.join(dir, entry.name), depth + 1)
      } else if (entry.name.endsWith(".css")) {
        const file = path.join(dir, entry.name)
        if (importsTailwind(readFileSync(file, "utf8"))) found.push(path.relative(cwd, file))
      }
    }
  }
  walk(cwd, 0)
  return found.sort((a, b) => a.length - b.length)[0] ?? null
}

/** The alias that points at the source root ("@/" → ./ or ./src). */
export function rootAlias(cwd: string) {
  const maps = pathAliases(cwd)
  const preferred = maps.find((map) => map.prefix === "@/") ?? maps[0]
  return preferred ?? null
}

export interface Detected {
  config: Config
  /** Notes for the user about what was found. */
  framework: string
}

export function detectProject(cwd: string): Detected {
  const pkg = readPackageJson(cwd)
  if (!pkg) {
    throw new CliError(`No package.json in ${cwd}. Run this in your project's folder, or pass --cwd.`)
  }
  const deps = allDependencies(pkg)
  if (!deps.react) throw new CliError("YolkUI components are React components; react is not in package.json.")

  const major = tailwindMajor(cwd, pkg)
  if (major === null) {
    throw new CliError(
      "Tailwind CSS is not installed. YolkUI needs Tailwind CSS v4: https://tailwindcss.com/docs/installation",
    )
  }
  if (major < 4) {
    throw new CliError(
      `This project uses Tailwind CSS v${major}. YolkUI needs v4: https://tailwindcss.com/docs/upgrade-guide`,
    )
  }

  const css = findTailwindCss(cwd)
  if (!css) {
    throw new CliError('No CSS file imports Tailwind (@import "tailwindcss"). Add one, then run init again.')
  }

  const alias = rootAlias(cwd)
  if (!alias) {
    throw new CliError(
      'No import alias found. Add one to tsconfig.json, e.g. "paths": { "@/*": ["./*"] } (or ["./src/*"]), then run init again.',
    )
  }
  const prefix = alias.prefix.replace(/\/$/, "")

  const framework = deps.next ? "Next.js" : deps["react-router"] ? "React Router" : deps.vite ? "Vite" : "React"
  const usesAppRouter =
    !!deps.next && (existsSync(path.join(cwd, "app")) || existsSync(path.join(cwd, "src", "app")))

  return {
    framework,
    config: {
      $schema: "https://ui.shadcn.com/schema.json",
      style: "new-york",
      rsc: usesAppRouter,
      tsx: existsSync(path.join(cwd, "tsconfig.json")),
      tailwind: { config: "", css, baseColor: "gray", cssVariables: true, prefix: "" },
      iconLibrary: "lucide",
      aliases: {
        components: `${prefix}/components`,
        utils: `${prefix}/lib/utils`,
        ui: `${prefix}/components/ui`,
        lib: `${prefix}/lib`,
        hooks: `${prefix}/hooks`,
      },
    },
  }
}

/** The project's alias for each of our own import paths. */
function aliasTable(config: Config) {
  const { aliases } = config
  const prefix = aliases.components.split("/")[0]
  return {
    ui: aliases.ui ?? `${aliases.components}/ui`,
    utils: aliases.utils,
    lib: aliases.lib ?? `${prefix}/lib`,
    components: aliases.components,
    hooks: aliases.hooks ?? `${prefix}/hooks`,
  }
}

/**
 * Our files import "@/components/ui/x" and "@/lib/utils"; a project may use
 * other aliases (components.json). Rewrite every `@/` import to the project's.
 */
export function rewriteImports(source: string, config: Config) {
  const table = aliasTable(config)
  return source.replace(/((?:from|import)\s*["'])@\/([^"']+)(["'])/g, (_, start, spec: string, end) => {
    return `${start}${mapSpecifier(spec, table)}${end}`
  })
}

function mapSpecifier(spec: string, table: ReturnType<typeof aliasTable>) {
  if (spec === "lib/utils") return table.utils
  if (spec.startsWith("components/ui/")) return `${table.ui}/${spec.slice("components/ui/".length)}`
  if (spec.startsWith("components/")) return `${table.components}/${spec.slice("components/".length)}`
  if (spec.startsWith("lib/")) return `${table.lib}/${spec.slice("lib/".length)}`
  if (spec.startsWith("hooks/")) return `${table.hooks}/${spec.slice("hooks/".length)}`
  return `${table.components.split("/")[0]}/${spec}`
}

/** Where a registry file lands: its alias, resolved through tsconfig paths. */
export function targetPath(cwd: string, filePath: string, config: Config) {
  const table = aliasTable(config)
  const withoutExt = filePath.replace(/\.(tsx?|jsx?)$/, "")
  const ext = filePath.slice(withoutExt.length)
  const spec = mapSpecifier(withoutExt, table)
  const maps = pathAliases(cwd).sort((a, b) => b.prefix.length - a.prefix.length)
  const map = maps.find((entry) => spec.startsWith(entry.prefix))
  if (!map) {
    throw new CliError(
      `Cannot resolve "${spec}": no matching path alias in tsconfig.json. Check the aliases in ${CONFIG_FILE}.`,
    )
  }
  return path.join(map.dir, spec.slice(map.prefix.length) + ext)
}
