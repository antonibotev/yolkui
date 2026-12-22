import { CliError } from "./project.js"
import type { CssVars } from "./css.js"
import { RUN } from "./io.js"

export const DEFAULT_REGISTRY = "https://yolkui.com/r"

export interface RegistryFile {
  path: string
  type: string
  content: string
  target?: string
}

export interface RegistryItem {
  name: string
  type: string
  title?: string
  description?: string
  dependencies?: string[]
  devDependencies?: string[]
  registryDependencies?: string[]
  files?: RegistryFile[]
  cssVars?: CssVars
  /** Extra CSS, shadcn's shape: `{ "@utility text-overline-mono": { "text-transform": "uppercase" } }`. */
  css?: Record<string, unknown>
}

export interface RegistryIndex {
  name: string
  items: Omit<RegistryItem, "files">[]
}

export function registryBase(override?: string, style?: string) {
  const root = (override ?? process.env.YOLKUI_REGISTRY ?? DEFAULT_REGISTRY).replace(/\/$/, "")
  return style ? `${root}/styles/${style}` : root
}

async function getJson<T>(url: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, { headers: { accept: "application/json" } })
  } catch (error) {
    const reason = error instanceof Error && error.cause instanceof Error ? error.cause.message : String(error)
    throw new CliError(`Could not reach ${url} (${reason}). Check your connection.`)
  }
  if (response.status === 404) throw new NotFound(url)
  if (!response.ok) throw new CliError(`${url} answered ${response.status} ${response.statusText}.`)
  try {
    return (await response.json()) as T
  } catch {
    throw new CliError(`${url} did not return JSON.`)
  }
}

class NotFound extends CliError {
  constructor(readonly url: string) {
    super(`Not found: ${url}`)
  }
}

export function fetchIndex(base: string) {
  return getJson<RegistryIndex>(`${base}/registry.json`)
}

/**
 * A dependency URL points at the public registry. When the CLI reads another
 * one (--registry, e.g. a local dev server, or a style), the same item comes from there.
 */
export function itemUrl(reference: string, base: string) {
  if (/^https?:\/\//.test(reference)) {
    if (reference.startsWith(`${DEFAULT_REGISTRY}/`) && base !== DEFAULT_REGISTRY) {
      return `${base}/${reference.slice(DEFAULT_REGISTRY.length + 1).replace(/^styles\/[^/]+\//, "")}`
    }
    return reference
  }
  return `${base}/${reference}.json`
}

/**
 * Every item the requested ones need, each once, dependencies first. A name
 * no registry item has is reported with the closest names.
 */
export async function resolveItems(names: string[], base: string, index?: RegistryIndex) {
  const resolved = new Map<string, RegistryItem>()
  const order: RegistryItem[] = []
  const visiting = new Set<string>()

  const visit = async (reference: string, requestedBy?: string) => {
    const url = itemUrl(reference, base)
    if (resolved.has(url) || visiting.has(url)) return
    visiting.add(url)
    let item: RegistryItem
    try {
      item = await getJson<RegistryItem>(url)
    } catch (error) {
      if (error instanceof NotFound && !requestedBy) {
        throw new CliError(unknownMessage(reference, index))
      }
      throw error
    }
    for (const dependency of item.registryDependencies ?? []) await visit(dependency, item.name)
    resolved.set(url, item)
    order.push(item)
  }

  for (const name of names) await visit(name)
  return order
}

function unknownMessage(name: string, index?: RegistryIndex) {
  const names = index?.items.map((item) => item.name) ?? []
  const close = names
    .map((candidate) => ({ candidate, distance: distance(name, candidate) }))
    .filter(({ candidate, distance }) => distance <= 2 || candidate.includes(name))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3)
    .map(({ candidate }) => candidate)
  const hint = close.length ? ` Did you mean ${close.join(", ")}?` : ""
  return `There is no component called "${name}".${hint} Run "${RUN} list" to see them all.`
}

/** Levenshtein distance, for "did you mean". */
function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const current = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1))
      previous = current
    }
  }
  return row[b.length]
}
