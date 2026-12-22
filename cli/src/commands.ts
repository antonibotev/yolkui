import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import { mergeCss } from "./css.js"
import { bold, confirm, detectPackageManager, dim, green, installCommand, log, run, RUN, yellow } from "./io.js"
import {
  allDependencies,
  CliError,
  CONFIG_FILE,
  type Config,
  detectProject,
  readConfig,
  readPackageJson,
  readTheme,
  rewriteImports,
  THEME_FILE,
  targetPath,
} from "./project.js"
import { fetchIndex, type RegistryItem, resolveItems } from "./registry.js"

export interface Options {
  cwd: string
  registry: string
  /** The look asked for with --theme or kept in yolkui.json; none is the default. */
  theme?: string
  yes: boolean
  overwrite: boolean
  install: boolean
}

const rel = (options: Options, file: string) => path.relative(options.cwd, file) || "."

export async function init(options: Options) {
  const existing = readConfig(options.cwd)
  if (existing) {
    log(`${CONFIG_FILE} is already here; using its paths.`)
    await add(["theme", "utils"], options, existing)
    return
  }
  const { config, framework } = detectProject(options.cwd)
  log(`${bold(framework)} project, Tailwind CSS v4, styles in ${bold(config.tailwind.css)}.`)
  writeFileSync(path.join(options.cwd, CONFIG_FILE), `${JSON.stringify(config, null, 2)}\n`)
  log(`${green("created")} ${CONFIG_FILE}`)
  await add(["theme", "utils"], options, config)
}

export async function add(names: string[], options: Options, known?: Config) {
  if (!names.length) throw new CliError(`Name a component: ${RUN} add button. "${RUN} list" shows them all.`)

  let config = known ?? readConfig(options.cwd)
  if (!config) {
    const go =
      options.yes || (await confirm(`No ${CONFIG_FILE} here. Set up YolkUI in this project first?`, true))
    if (!go) throw new CliError(`Run "${RUN} init" first.`)
    const detected = detectProject(options.cwd)
    config = detected.config
    log(`${bold(detected.framework)} project, Tailwind CSS v4, styles in ${bold(config.tailwind.css)}.`)
    writeFileSync(path.join(options.cwd, CONFIG_FILE), `${JSON.stringify(config, null, 2)}\n`)
    log(`${green("created")} ${CONFIG_FILE}`)
  }

  const index = await fetchIndex(options.registry).catch(() => undefined)
  if (options.theme && !index) throw new CliError(`Could not read a theme called "${options.theme}". Check its name and your connection.`)
  const items = await resolveItems(names, options.registry, index)

  // Kept in the project, so the next add brings the same look without the flag.
  if (options.theme && readTheme(options.cwd) !== options.theme) {
    writeFileSync(path.join(options.cwd, THEME_FILE), `${JSON.stringify({ theme: options.theme }, null, 2)}\n`)
    log(`${green("created")} ${THEME_FILE}`)
  }
  await writeFiles(items, config, options)
  await writeTheme(items, config, options)
  await installDependencies(items, options)

  const requested = items.filter((item) => names.includes(item.name)).map((item) => item.name)
  if (requested.length && !requested.every((name) => name === "theme" || name === "utils")) {
    log()
    log(`${green("Done.")} The code is yours now: edit it in place.`)
  }
}

async function writeFiles(items: RegistryItem[], config: Config, options: Options) {
  for (const item of items) {
    for (const file of item.files ?? []) {
      const target = targetPath(options.cwd, file.path, config)
      const content = rewriteImports(file.content, config)
      const shown = rel(options, target)
      if (existsSync(target)) {
        const current = readFileSync(target, "utf8")
        if (current === content) {
          log(`${dim("unchanged")} ${shown}`)
          continue
        }
        const replace =
          options.overwrite ||
          (!options.yes && (await confirm(`${shown} already exists and differs. Overwrite it?`, false)))
        if (!replace) {
          log(`${yellow("kept")} ${shown} ${dim("(--overwrite replaces it)")}`)
          continue
        }
        writeFileSync(target, content)
        log(`${green("updated")} ${shown}`)
        continue
      }
      mkdirSync(path.dirname(target), { recursive: true })
      writeFileSync(target, content)
      log(`${green("created")} ${shown}`)
    }
  }
}

// The theme's `@utility name` entries, from shadcn's `css` shape.
function utilitiesOf(css: RegistryItem["css"]) {
  const utilities: Record<string, Record<string, string>> = {}
  for (const [key, value] of Object.entries(css ?? {})) {
    const name = key.match(/^@utility\s+([\w-]+)$/)?.[1]
    if (name && value && typeof value === "object") utilities[name] = value as Record<string, string>
  }
  return utilities
}

async function writeTheme(items: RegistryItem[], config: Config, options: Options) {
  const theme = items.find((item) => item.cssVars)
  const vars = theme?.cssVars
  if (!vars) return
  const utilities = utilitiesOf(theme.css)
  const file = path.join(options.cwd, config.tailwind.css)
  if (!existsSync(file)) {
    throw new CliError(`${config.tailwind.css} (tailwind.css in ${CONFIG_FILE}) does not exist.`)
  }
  const css = readFileSync(file, "utf8")
  const shown = config.tailwind.css

  let result = mergeCss(css, vars, { replace: false, utilities })
  let replaced = 0
  if (result.changed.length) {
    const sample = result.changed.slice(0, 4).map((name) => `--${name}`).join(", ")
    const more = result.changed.length > 4 ? ` and ${result.changed.length - 4} more` : ""
    log(`${shown} already sets ${result.changed.length} of YolkUI's tokens to other values (${sample}${more}).`)
    const replace =
      options.overwrite ||
      options.yes ||
      (await confirm("Use YolkUI's values? Components are tuned and contrast-checked with them.", true))
    if (replace) {
      result = mergeCss(css, vars, { replace: true, utilities })
      replaced = result.changed.length
    } else log(dim("  Kept your values; only missing tokens are added."))
  }

  if (result.css === css) {
    log(`${dim("unchanged")} ${shown}`)
    return
  }
  writeFileSync(file, result.css)
  const parts = [
    result.added ? `${result.added} tokens added` : null,
    replaced ? `${replaced} replaced` : null,
  ].filter(Boolean)
  log(`${green("updated")} ${shown}${parts.length ? dim(` (${parts.join(", ")})`) : ""}`)
}

async function installDependencies(items: RegistryItem[], options: Options) {
  const present = allDependencies(readPackageJson(options.cwd))
  const wanted = new Map<string, string>()
  for (const item of items) {
    for (const spec of item.dependencies ?? []) {
      const at = spec.lastIndexOf("@")
      const name = at > 0 ? spec.slice(0, at) : spec
      if (!present[name]) wanted.set(name, spec)
    }
  }
  if (!wanted.size) return
  const manager = detectPackageManager(options.cwd)
  const [command, args] = installCommand(manager, [...wanted.values()])
  if (!options.install) {
    log()
    log(`Install the dependencies: ${bold(`${command} ${args.join(" ")}`)}`)
    return
  }
  log()
  log(`${dim("$")} ${command} ${args.join(" ")}`)
  try {
    await run(command, args, options.cwd)
  } catch {
    throw new CliError(`Installing failed. Run it yourself: ${command} ${args.join(" ")}`)
  }
}

export async function list(options: Options) {
  const index = await fetchIndex(options.registry)
  const components = index.items.filter((item) => item.type === "registry:ui")
  const width = Math.max(...components.map((item) => item.name.length))
  for (const item of components) {
    log(`${bold(item.name.padEnd(width))}  ${dim(item.description ?? "")}`)
  }
  log()
  log(`Add one: ${bold(`${RUN} add <name>`)}`)
}
