import { spawn } from "node:child_process"
import { existsSync } from "node:fs"
import path from "node:path"
import { createInterface } from "node:readline/promises"

const useColor = process.stdout.isTTY && !process.env.NO_COLOR

const paint = (code: string) => (text: string) => (useColor ? `\x1b[${code}m${text}\x1b[0m` : text)
export const bold = paint("1")
export const dim = paint("2")
export const green = paint("32")
export const yellow = paint("33")
export const red = paint("31")

/** How the docs and messages tell people to run the CLI. */
export const RUN = "npx @yolkui/cli"

export const log = (line = "") => process.stdout.write(`${line}\n`)

/** Ask yes/no. Without a terminal (CI, a pipe) the default answer is taken. */
export async function confirm(question: string, fallback: boolean) {
  if (!process.stdin.isTTY) return fallback
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  try {
    const answer = (await rl.question(`${question} ${dim(fallback ? "(Y/n)" : "(y/N)")} `)).trim().toLowerCase()
    if (!answer) return fallback
    return answer === "y" || answer === "yes"
  } finally {
    rl.close()
  }
}

export type PackageManager = "npm" | "pnpm" | "yarn" | "bun"

const LOCKFILES: [string, PackageManager][] = [
  ["pnpm-lock.yaml", "pnpm"],
  ["bun.lock", "bun"],
  ["bun.lockb", "bun"],
  ["yarn.lock", "yarn"],
  ["package-lock.json", "npm"],
]

/** From the nearest lockfile (a monorepo keeps it at the root), then the runner. */
export function detectPackageManager(cwd: string): PackageManager {
  let dir = path.resolve(cwd)
  while (true) {
    for (const [file, manager] of LOCKFILES) {
      if (existsSync(path.join(dir, file))) return manager
    }
    const parent = path.dirname(dir)
    if (parent === dir) break
    dir = parent
  }
  const agent = process.env.npm_config_user_agent ?? ""
  for (const manager of ["pnpm", "yarn", "bun"] as const) {
    if (agent.startsWith(manager)) return manager
  }
  return "npm"
}

export function installCommand(manager: PackageManager, packages: string[], dev = false) {
  const verb = manager === "npm" ? "install" : "add"
  const flag = dev ? (manager === "npm" ? "--save-dev" : "-D") : null
  return [manager, [verb, ...(flag ? [flag] : []), ...packages]] as const
}

export function run(command: string, args: readonly string[], cwd: string) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: "inherit", shell: process.platform === "win32" })
    child.on("error", reject)
    child.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`${command} ${args.join(" ")} exited with ${code}`)),
    )
  })
}
