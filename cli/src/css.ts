/**
 * Writes a theme's tokens into a project's CSS file without touching anything
 * else in it: values of existing tokens are replaced in place, missing tokens
 * are added at the end of their block, and blocks that do not exist yet are
 * appended. Running it twice changes nothing the second time.
 */

export interface CssVars {
  theme?: Record<string, string>
  light?: Record<string, string>
  dark?: Record<string, string>
}

export interface MergeOptions {
  /** Replace values of tokens the file already has. Off: only add missing ones. */
  replace: boolean
  /**
   * The theme's utilities, by name: a type role's capitals ride on its class name
   * (`text-overline-mono`), since a token cannot carry them. Added when missing.
   */
  utilities?: Record<string, Record<string, string>>
}

export interface MergeResult {
  css: string
  added: number
  /** Tokens whose value differs from ours (replaced when `replace` is on). */
  changed: string[]
}

/** Dark mode follows data-mode="dark" or a .dark class (next-themes). */
export const DARK_VARIANT =
  '@custom-variant dark (&:where([data-mode="dark"], [data-mode="dark"] *, .dark, .dark *));'

const BASE_LAYER = `@layer base {
  * {
    @apply border-border outline-ring;
  }

  body {
    @apply bg-background text-foreground;
  }
}`

interface Rule {
  prelude: string
  /** Where the rule's text begins (whitespace before the prelude included). */
  start: number
  /** Index of "{". */
  open: number
  /** Index of the matching "}". */
  close: number
}

interface Statement {
  text: string
  start: number
  end: number
}

/** Top-level rules and statements, skipping comments and strings. */
export function scan(css: string) {
  const rules: Rule[] = []
  const statements: Statement[] = []
  let depth = 0
  let segmentStart = 0
  let open = -1
  let i = 0
  while (i < css.length) {
    const char = css[i]
    if (char === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2)
      i = end === -1 ? css.length : end + 2
      continue
    }
    if (char === '"' || char === "'") {
      let j = i + 1
      while (j < css.length && css[j] !== char) j += css[j] === "\\" ? 2 : 1
      i = j + 1
      continue
    }
    if (char === "{") {
      if (depth === 0) open = i
      depth++
    } else if (char === "}") {
      depth--
      if (depth === 0) {
        rules.push({ prelude: stripComments(css.slice(segmentStart, open)).trim(), start: segmentStart, open, close: i })
        segmentStart = i + 1
      }
    } else if (char === ";" && depth === 0) {
      statements.push({
        text: stripComments(css.slice(segmentStart, i)).trim(),
        start: segmentStart,
        end: i + 1,
      })
      segmentStart = i + 1
    }
    i++
  }
  return { rules, statements }
}

function stripComments(text: string) {
  return text.replace(/\/\*[\s\S]*?\*\//g, "")
}

function selectors(prelude: string) {
  return prelude.split(",").map((part) => part.trim())
}

function findRule(rules: Rule[], match: (prelude: string) => boolean) {
  return rules.find((rule) => match(rule.prelude))
}

const isLight = (prelude: string) => selectors(prelude).includes(":root")
const isDark = (prelude: string) => selectors(prelude).includes(".dark")
const isTheme = (prelude: string) => /^@theme\s+inline\b/.test(prelude)

function escape(name: string) {
  return name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/**
 * Sets `vars` in a block body. Returns the new body and what changed. Only
 * declarations directly in the body count: a token inside a nested rule
 * (`@media { :root { … } }`) is left alone.
 */
function setVars(body: string, vars: Record<string, string>, options: MergeOptions) {
  let next = body
  let added = 0
  const changed: string[] = []
  const missing: string[] = []
  for (const [name, value] of Object.entries(vars)) {
    const pattern = new RegExp(`(^|[;{\\s])(--${escape(name)}\\s*:\\s*)([^;{}]*?)(\\s*)(;|(?=\\}|$))`)
    const match = topLevelMatch(next, pattern)
    if (!match) {
      missing.push(`  --${name}: ${value};`)
      continue
    }
    const current = match[3].replace(/\s+/g, " ").trim()
    if (current === value) continue
    changed.push(name)
    if (!options.replace) continue
    const start = (match.index ?? 0) + match[1].length + match[2].length
    const end = start + match[3].length
    next = next.slice(0, start) + value + next.slice(end)
  }
  if (missing.length) {
    const trimmed = next.replace(/\s*$/, "")
    const needsSemicolon = trimmed.length > 0 && !/[;{}]$/.test(trimmed) && !/\*\/$/.test(trimmed)
    next = `${trimmed}${needsSemicolon ? ";" : ""}\n${missing.join("\n")}\n`
    added = missing.length
  }
  return { body: next, added, changed }
}

/** The first match of `pattern` outside comments and nested blocks. */
function topLevelMatch(body: string, pattern: RegExp) {
  // Blank out comments and nested blocks so their declarations never match,
  // keeping every index the same.
  const masked = body.replace(/\/\*[\s\S]*?\*\//g, (comment) => " ".repeat(comment.length))
  let depth = 0
  let out = ""
  for (let i = 0; i < masked.length; i++) {
    const char = masked[i]
    if (char === "{") depth++
    out += depth > 0 ? " " : char
    if (char === "}") depth = Math.max(0, depth - 1)
  }
  return out.match(pattern)
}

function block(prelude: string, vars: Record<string, string>) {
  const lines = Object.entries(vars).map(([name, value]) => `  --${name}: ${value};`)
  return `${prelude} {\n${lines.join("\n")}\n}`
}

export function mergeCss(css: string, vars: CssVars, options: MergeOptions): MergeResult {
  let next = css
  let added = 0
  const changed: string[] = []
  const appended: string[] = []

  const targets: [Record<string, string> | undefined, (prelude: string) => boolean, string][] = [
    [vars.light, isLight, ':root,\n[data-mode="light"]'],
    [vars.dark, isDark, '.dark,\n[data-mode="dark"]'],
    [vars.theme, isTheme, "@theme inline"],
  ]

  for (const [entries, match, prelude] of targets) {
    if (!entries || !Object.keys(entries).length) continue
    const rule = findRule(scan(next).rules, match)
    if (!rule) {
      appended.push(block(prelude, entries))
      added += Object.keys(entries).length
      continue
    }
    const result = setVars(next.slice(rule.open + 1, rule.close), entries, options)
    next = next.slice(0, rule.open + 1) + result.body + next.slice(rule.close)
    added += result.added
    changed.push(...result.changed)
  }

  // A starter's `@media (prefers-color-scheme: dark) { :root { --background… } }`
  // would swap a few of our tokens on a dark OS and leave the rest light. Our
  // dark theme is the .dark block, so those overrides go.
  const media = removeMediaDarkOverrides(next, vars, options)
  next = media.css
  changed.push(...media.changed)

  // Our dark variant also matches data-mode="dark". An existing one (e.g.
  // `&:is(.dark *)`) is replaced: ours matches everything it matched. One that reads
  // data-theme stays, or that project's dark mode would stop working.
  const variant = scan(next).statements.find((statement) =>
    /^@custom-variant\s+dark\b/.test(statement.text),
  )
  if (variant) {
    if (!variant.text.includes("[data-theme") && variant.text.replace(/\s+/g, " ") !== DARK_VARIANT.replace(/;$/, "")) {
      const leading = next.slice(variant.start).match(/^\s*/)?.[0] ?? ""
      next = next.slice(0, variant.start) + leading + DARK_VARIANT + next.slice(variant.end)
    }
  } else {
    next = insertAfterImports(next, DARK_VARIANT)
  }

  if (!scan(next).rules.some((rule) => /^@layer\s+base\b/.test(rule.prelude))) {
    appended.push(BASE_LAYER)
  }

  for (const [name, declarations] of Object.entries(options.utilities ?? {})) {
    const exists = scan(next).rules.some((rule) => rule.prelude.replace(/\s+/g, " ").trim() === `@utility ${name}`)
    if (exists) continue
    const lines = Object.entries(declarations).map(([property, value]) => `  ${property}: ${value};`)
    appended.push(`@utility ${name} {\n${lines.join("\n")}\n}`)
  }

  if (appended.length) {
    next = `${next.replace(/\s*$/, "")}\n\n${appended.join("\n\n")}\n`
  }

  return { css: next, added, changed: [...new Set(changed)] }
}

function removeMediaDarkOverrides(css: string, vars: CssVars, options: MergeOptions) {
  const ours = new Set([...Object.keys(vars.light ?? {}), ...Object.keys(vars.dark ?? {})])
  const changed: string[] = []
  const media = scan(css).rules.find((rule) =>
    /^@media\b[^{]*prefers-color-scheme\s*:\s*dark/.test(rule.prelude),
  )
  if (!media) return { css, changed }
  const inner = css.slice(media.open + 1, media.close)
  const root = scan(inner).rules.find((rule) => isLight(rule.prelude))
  if (!root) return { css, changed }

  let body = inner.slice(root.open + 1, root.close)
  for (const name of ours) {
    const pattern = new RegExp(`\\s*--${escape(name)}\\s*:[^;{}]*;?`)
    if (!pattern.test(body)) continue
    changed.push(name)
    if (options.replace) body = body.replace(pattern, "")
  }
  if (!options.replace || !changed.length) return { css, changed }

  let nextInner: string
  if (body.trim()) {
    nextInner = inner.slice(0, root.open + 1) + body + inner.slice(root.close)
  } else {
    nextInner = inner.slice(0, root.start) + inner.slice(root.close + 1)
  }
  if (!stripComments(nextInner).trim()) {
    const start = media.start
    const tail = css.slice(media.close + 1).replace(/^[ \t]*\n/, "")
    return { css: css.slice(0, start).replace(/\n+$/, "\n") + tail.replace(/^\n+/, "\n"), changed }
  }
  return { css: css.slice(0, media.open + 1) + nextInner + css.slice(media.close), changed }
}

/** After the last top-level @import, or at the top. */
function insertAfterImports(css: string, line: string) {
  const imports = scan(css).statements.filter((statement) => /^@import\b/.test(statement.text))
  const last = imports.at(-1)
  if (!last) return `${line}\n\n${css}`
  return `${css.slice(0, last.end)}\n\n${line}${css.slice(last.end)}`
}

/** True when the file loads Tailwind CSS v4. */
export function importsTailwind(css: string) {
  return scan(css).statements.some((statement) =>
    /^@import\s+(url\()?["']tailwindcss["']/.test(statement.text),
  )
}
