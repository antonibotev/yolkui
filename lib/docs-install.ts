/** The package managers the Installation tabs offer, in order. */
export const managers = [
  { id: "pnpm", run: "pnpm dlx", add: "pnpm add" },
  { id: "npm", run: "npx", add: "npm install" },
  { id: "yarn", run: "yarn dlx", add: "yarn add" },
  { id: "bun", run: "bunx --bun", add: "bun add" },
] as const

export type Manager = (typeof managers)[number]["id"]

const manager = (id: Manager) => managers.find((m) => m.id === id)!

/** `pnpm dlx @yolkui/cli add button` from `npx @yolkui/cli`. */
export function cliCommand(id: Manager, cli: string, name: string) {
  return `${manager(id).run} ${cli.replace(/^npx\s+/, "")} add ${name}`
}

/** `pnpm add a b` from `a@^1`, `b@~2`. */
export function installCommand(id: Manager, dependencies: string[]) {
  return `${manager(id).add} ${dependencies.map((d) => d.replace(/@[\^~]?[\d.]+$/, "")).join(" ")}`
}

/** A command written for npm (`npx`, `npm install`, `npx create-x@latest`) in another package manager's words. */
export function shellCommand(id: Manager, text: string) {
  const m = manager(id)
  return text
    .split("\n")
    .map((line) => {
      const create = line.match(/^npx create-([\w-]+)@latest(.*)$/)
      if (create) return id === "npm" ? line : `${id} create ${create[1]}${create[2]}`
      if (line.startsWith("npx ")) return `${m.run} ${line.slice(4)}`
      if (line.startsWith("npm install ")) return `${m.add} ${line.slice(12)}`
      return line
    })
    .join("\n")
}
