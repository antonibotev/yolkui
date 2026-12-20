/**
 * Writes YolkUI's theme as Elyx tokens in design/tokens, read from app/globals.css
 * and Tailwind's palette, so the design files never drift from the code:
 *
 *   colors.elyx       every color token, light
 *   colors-dark.elyx  the dark values, chosen when a board sets appearance=dark
 *   radius.elyx       the radius steps, in px
 *   type.elyx         the text roles: size, line height, letter spacing, style
 *
 *   npm run elyx:tokens
 *
 * Run it after a token changes. tests/elyx.test.ts fails while the files are stale.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

export const TOKENS_DIR = "design/tokens"
const HEADER = "// Written by scripts/elyx-tokens.ts from app/globals.css. Run npm run elyx:tokens after a token changes.\n"

const globals = readFileSync("app/globals.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
// A leading newline, so block() finds a block on the first line like any other.
const tailwind = "\n" + readFileSync("node_modules/tailwindcss/theme.css", "utf8")

/** The declarations of the block whose selector starts a line with `selector`, in order. */
function block(source: string, selector: string): [string, string][] {
  const start = source.indexOf("\n" + selector)
  if (start < 0) throw new Error(`No ${selector} block`)
  const body = source.slice(source.indexOf("{", start) + 1, source.indexOf("\n}", start))
  return [...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.replace(/\s+/g, " ").trim()])
}

export const palette: Record<string, string> = Object.fromEntries(block(tailwind, "@theme default"))
const lightList = block(globals, ":root,")
export const light = Object.fromEntries(lightList)
export const dark = { ...light, ...Object.fromEntries(block(globals, ".dark,")) }
export const inline = Object.fromEntries(block(globals, "@theme inline"))

// Colors, in OKLab with an alpha, so mixes and alphas compute as the browser does.
export type Color = { L: number; a: number; b: number; alpha: number }

function fromHex(hex: string): Color {
  const digits = hex.length === 4 ? [...hex.slice(1)].map((d) => d + d) : hex.slice(1).match(/../g)!
  const [r, g, b] = digits.map((d) => {
    const c = parseInt(d, 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    alpha: 1,
  }
}

/** A part of color-mix(): a color and the share written after it, if any. */
function mixPart(part: string, theme: Record<string, string>) {
  const share = part.match(/\s([\d.]+)%$/)
  const color = resolve(share ? part.slice(0, share.index) : part, theme)
  return { color, share: share ? Number(share[1]) / 100 : undefined }
}

/** Splits at the commas that are not inside brackets. */
export function splitArgs(text: string) {
  const parts: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "(") depth++
    else if (text[i] === ")") depth--
    else if (text[i] === "," && depth === 0) {
      parts.push(text.slice(start, i).trim())
      start = i + 1
    }
  }
  return [...parts, text.slice(start).trim()]
}

/** A token's color, or null when the value is not a color (a shadow, a length). */
export function resolve(value: string, theme: Record<string, string>): Color | null {
  value = value.trim()
  if (value === "transparent") return { L: 0, a: 0, b: 0, alpha: 0 }
  const ref = value.match(/^var\((--[\w-]+)\)$/)
  if (ref) {
    const next = theme[ref[1]] ?? palette[ref[1]]
    return next ? resolve(next, theme) : null
  }
  if (/^#[0-9a-f]{3}$|^#[0-9a-f]{6}$/i.test(value)) return fromHex(value)
  // A hue of `none` (a gray) counts as 0.
  const oklch = value.match(/^oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+|none)\)$/)
  if (oklch) {
    const [L, C, H] = [Number(oklch[1]) / 100, Number(oklch[2]), ((oklch[3] === "none" ? 0 : Number(oklch[3])) * Math.PI) / 180]
    return { L, a: C * Math.cos(H), b: C * Math.sin(H), alpha: 1 }
  }
  const alpha = value.match(/^--alpha\((.+)\s\/\s([\d.]+)%\)$/)
  if (alpha) {
    const color = resolve(alpha[1], theme)
    return color && { ...color, alpha: color.alpha * (Number(alpha[2]) / 100) }
  }
  const mix = value.match(/^color-mix\(in oklab,\s*(.+)\)$/)
  if (mix) {
    const [first, second] = splitArgs(mix[1]).map((part) => mixPart(part, theme))
    if (!first.color || !second.color) return null
    // CSS: a missing share is what the other leaves, and both missing are half each.
    const p1 = first.share ?? (second.share !== undefined ? 1 - second.share : 0.5)
    const p2 = second.share ?? 1 - p1
    const [c1, c2] = [first.color, second.color]
    // Premultiplied, as color-mix() mixes a translucent color.
    const alpha = c1.alpha * p1 + c2.alpha * p2
    const channel = (key: "L" | "a" | "b") => (alpha === 0 ? 0 : (c1[key] * c1.alpha * p1 + c2[key] * c2.alpha * p2) / alpha)
    return { L: channel("L"), a: channel("a"), b: channel("b"), alpha }
  }
  return null
}

export const round = (value: number, places: number) => Number(value.toFixed(places)).toString()

/** Elyx writes OKLCH with commas, lightness and alpha as percentages. */
export function elyxColor({ L, a, b, alpha }: Color) {
  const C = Math.hypot(a, b)
  const H = C < 0.0001 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360
  const parts = [`${round(L * 100, 2)}%`, round(C, 4), round(H, 2)]
  if (alpha < 1) parts.push(`${round(alpha * 100, 2)}%`)
  return `oklch(${parts.join(", ")})`
}

const name = (token: string) => token.replace(/^--/, "")

export const colorNames = lightList.map(([token]) => token).filter((token) => resolve(light[token], light))
const lightColors = colorNames.map((token) => [token, elyxColor(resolve(light[token], light)!)] as const)
const darkColors = colorNames
  .map((token) => [token, elyxColor(resolve(dark[token], dark)!)] as const)
  .filter(([token, value], index) => value !== lightColors[index][1] && token)

const members = (rows: readonly (readonly [string, string])[]) => rows.map(([token, value]) => `  ${name(token)}: ${value}`).join(",\n")

/** Each token file's name and the text it should hold. */
export const tokenFiles: Record<string, string> = {}
const files = tokenFiles

files["colors.elyx"] = `${HEADER}import "./colors-dark.elyx" as dark

@variants(dark.dark-colors)
export colors = tokens {
${members(lightColors)}
}
`

files["colors-dark.elyx"] = `${HEADER}import "./colors.elyx" as base

@context(appearance=dark)
file {}

export dark-colors = tokens : base.colors {
${members(darkColors)}
}
`

// Lengths: rem at 16px, calc() of one variable times a number.
export function px(value: string, theme: Record<string, string>): number {
  value = value.trim()
  if (value === "0") return 0
  const ref = value.match(/^var\((--[\w-]+)\)$/)
  if (ref) return px(theme[ref[1]] ?? palette[ref[1]], theme)
  const rem = value.match(/^([\d.]+)rem$/)
  if (rem) return Number(rem[1]) * 16
  const pixels = value.match(/^(-?[\d.]+)px$/)
  if (pixels) return Number(pixels[1])
  const times = value.match(/^calc\((var\(--[\w-]+\))\s*\*\s*([\d.]+)\)$/)
  if (times) return px(times[1], theme) * Number(times[2])
  throw new Error(`Not a length: ${value}`)
}

const radii: [string, number][] = [
  ["--radius", px(light["--radius"], light)],
  ...Object.keys(inline)
    .filter((token) => /^--radius-/.test(token))
    .map((token): [string, number] => [token, px(inline[token], light)]),
]
files["radius.elyx"] = `${HEADER}export radius = tokens {
${radii.map(([token, value]) => `  ${name(token)}: ${round(value, 2)}px`).join(",\n")}
}
`

// Text roles. Elyx sets a size as a number, the line height as a multiple of the
// size, letter spacing as a percent of the size and the weight as a style name.
const theme = { ...palette, ...inline }
export function number(value: string): number {
  value = value.trim()
  const ref = value.match(/^var\((--[\w-]+)\)$/)
  if (ref) {
    if (theme[ref[1]] === undefined) throw new Error(`No value for ${ref[1]}`)
    return number(theme[ref[1]])
  }
  const ratio = value.match(/^calc\(([\d.]+)\s*\/\s*([\d.]+)\)$/)
  if (ratio) return Number(ratio[1]) / Number(ratio[2])
  const em = value.match(/^(-?[\d.]+)em$/)
  if (em) return Number(em[1])
  if (/rem$/.test(value)) return px(value, theme)
  return Number(value)
}
const styles: Record<number, string> = { 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold" }
const roles = Object.keys(inline)
  .map((token) => token.match(/^--text-([\w-]+?)$/)?.[1])
  .filter((role): role is string => Boolean(role) && !role!.includes("--"))
export const type = roles.map((role) => {
  const size = number(inline[`--text-${role}`])
  const lineHeight = inline[`--text-${role}--line-height`]
  const height = !lineHeight ? 1.5 : /rem$/.test(lineHeight) ? px(lineHeight, theme) / size : number(lineHeight)
  const spacing = inline[`--text-${role}--letter-spacing`]
  const weight = inline[`--text-${role}--font-weight`]
  return {
    role,
    size,
    height,
    spacing: spacing ? number(spacing) * 100 : 0,
    style: styles[weight ? number(weight) : 400],
  }
})
files["type.elyx"] = `${HEADER}export font-sizes = tokens {
${type.map((t) => `  ${t.role}: ${round(t.size, 2)}`).join(",\n")}
}

export line-heights = tokens {
${type.map((t) => `  ${t.role}: ${round(t.height, 4)}`).join(",\n")}
}

export letter-spacings = tokens {
${type.map((t) => `  ${t.role}: ${round(t.spacing, 2)}%`).join(",\n")}
}

export font-styles = tokens {
${type.map((t) => `  ${t.role}: "${t.style}"`).join(",\n")}
}
`

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  for (const [file, text] of Object.entries(files)) writeFileSync(`${TOKENS_DIR}/${file}`, text)
  console.log(`${TOKENS_DIR}: ${lightColors.length} colors (${darkColors.length} differ in dark), ${radii.length} radii, ${type.length} text roles`)
}
