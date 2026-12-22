#!/usr/bin/env node
import { readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

import { add, init, list, type Options } from "./commands.js"
import { setupElyx } from "./elyx.js"
import { bold, dim, log, red, RUN } from "./io.js"
import { CliError, readConfig, readTheme } from "./project.js"
import { registryBase } from "./registry.js"

const HELP = `${bold("@yolkui/cli")} — add YolkUI components to your project. The code is copied in and becomes yours.

${bold("Usage")}
  ${RUN} init              Set up the tokens, cn() and components.json
  ${RUN} init --elyx       Also set up Elyx, the design editor, to draw your components
  ${RUN} add <name...>     Add components and what they need
  ${RUN} list              Show every component

${bold("Options")}
  -y, --yes          Take the default answer to every question (never overwrites files)
  -o, --overwrite    Replace files that already exist and differ
      --no-install   Print the install command instead of running it
      --cwd <dir>    The project folder (default: the current one)
      --registry <url>  Read another registry (default: https://yolkui.com/r)
      --theme <name>   Use another look; the project remembers it
      --elyx         With init: set up Elyx (elyx.design) as well
  -h, --help         Show this help
  -v, --version      Show the version

${dim("Docs: https://yolkui.com/docs/cli")}`

function version() {
  const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "package.json")
  return (JSON.parse(readFileSync(file, "utf8")) as { version: string }).version
}

async function main(argv: string[]) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      yes: { type: "boolean", short: "y", default: false },
      overwrite: { type: "boolean", short: "o", default: false },
      "no-install": { type: "boolean", default: false },
      cwd: { type: "string" },
      registry: { type: "string" },
      theme: { type: "string" },
      elyx: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
      version: { type: "boolean", short: "v", default: false },
    },
  })

  if (values.version) return log(version())
  const [command, ...names] = positionals
  if (values.help || !command) return log(HELP)

  const cwd = path.resolve(values.cwd ?? process.cwd())
  const theme = values.theme ?? readTheme(cwd)
  if (theme && !/^[a-z0-9-]+$/.test(theme)) throw new CliError(`"${theme}" is not a theme name.`)
  const options: Options = {
    cwd,
    // The default theme is the registry itself, so "--theme default" goes back to it.
    registry: registryBase(values.registry, theme === "default" ? undefined : theme),
    theme,
    yes: values.yes,
    overwrite: values.overwrite,
    install: !values["no-install"],
  }

  switch (command) {
    case "init": {
      await init(options)
      if (!values.elyx) return
      const config = readConfig(options.cwd)
      if (!config) throw new CliError("components.json is missing after init.")
      return setupElyx(options, config)
    }
    case "add":
      return add(names, options)
    case "list":
    case "ls":
      return list(options)
    default:
      throw new CliError(`Unknown command "${command}". Run "${RUN} --help".`)
  }
}

main(process.argv.slice(2)).catch((error: unknown) => {
  if (error instanceof CliError || (error instanceof TypeError && "code" in error)) {
    process.stderr.write(`${red("error")} ${error.message}\n`)
  } else {
    process.stderr.write(`${red("error")} ${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`)
  }
  process.exitCode = 1
})
