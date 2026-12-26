import { readFileSync } from "node:fs"
import { join } from "node:path"

/**
 * The Theming page's color tables, read from app/globals.css at build time, so the
 * values and contrast shown are always the ones the theme ships. Site-only; server
 * only (it reads files).
 */

export interface ThemeToken {
  /** The fill (or the color itself, for a token with no text on it). */
  token: string
  /** The text color on the fill, when the token is a pair. */
  foreground?: string
  use: string
}

export interface ThemeGroup {
  title: string
  tokens: ThemeToken[]
}

export const themeGroups: ThemeGroup[] = [
  {
    title: "Page and text",
    tokens: [
      { token: "--background", foreground: "--foreground", use: "The page and the text on it." },
      { token: "--card", foreground: "--card-foreground", use: "Card and Alert. A step above the page in dark." },
      { token: "--popover", foreground: "--popover-foreground", use: "Everything that floats: menus, Select, Combobox, Popover, Dialog, Toast." },
      { token: "--muted", foreground: "--muted-foreground", use: "Quiet fills (a read-only field, the Progress track); its text is the secondary text everywhere." },
    ],
  },
  {
    title: "Actions",
    tokens: [
      { token: "--primary", foreground: "--primary-foreground", use: "The default Button, a checked Checkbox, Radio and Switch, the selected day, the Slider." },
      { token: "--secondary", foreground: "--secondary-foreground", use: "The secondary Button, a neutral Badge, the Avatar fallback." },
      { token: "--accent", foreground: "--accent-foreground", use: "Hover on anything without a fill of its own: outline and ghost buttons, menu items, Toggle." },
      { token: "--accent-primary", foreground: "--accent-primary-foreground", use: "The blue Button (variant=\"accent\"), for an action that should stand out." },
      { token: "--soft", foreground: "--soft-foreground", use: "The raised surface: soft buttons, fields, the selected tab." },
      { token: "--brand", foreground: "--brand-foreground", use: "The Yolk color. Small highlights only, as a fill: as text it is too light." },
    ],
  },
  {
    title: "Status",
    tokens: [
      { token: "--success", foreground: "--success-foreground", use: "Done, saved, online." },
      { token: "--info", foreground: "--info-foreground", use: "Something to know, with nothing wrong." },
      { token: "--warning", foreground: "--warning-foreground", use: "Needs attention soon." },
      { token: "--destructive", foreground: "--destructive-foreground", use: "Errors, an invalid field, actions that delete." },
      { token: "--success-subtle", foreground: "--success-subtle-foreground", use: "A quiet tint for dense lists: a subtle Badge, an Alert." },
      { token: "--info-subtle", foreground: "--info-subtle-foreground", use: "The quiet tint of info." },
      { token: "--warning-subtle", foreground: "--warning-subtle-foreground", use: "The quiet tint of warning." },
      { token: "--destructive-subtle", foreground: "--destructive-subtle-foreground", use: "The quiet tint of destructive." },
      { token: "--accent-subtle", foreground: "--accent-subtle-foreground", use: "The quiet tint of the blue." },
      { token: "--brand-subtle", foreground: "--brand-subtle-foreground", use: "The quiet tint of the brand." },
    ],
  },
  {
    title: "Edges and focus",
    tokens: [
      { token: "--border", use: "Lines and dividers: separators, Accordion, Tabs." },
      { token: "--hairline", use: "The 1px edge of cards and popups, translucent so it reads on any fill." },
      { token: "--input", use: "A field's border in shadcn components; YolkUI fields draw the soft ring instead." },
      { token: "--ring", use: "The focus outline on every control." },
    ],
  },
  {
    title: "Charts",
    tokens: [
      ...["indigo", "cyan", "amber", "green", "red"].map((hue, i) => ({ token: `--chart-${i + 1}`, use: `Series ${i + 1}, ${hue}.` })),
      { token: "--chart-line", use: "The line that carries a label. The thin lines between are --border." },
      { token: "--chart-line-hover", use: "The line under the pointer." },
    ],
  },
  {
    title: "Sidebar",
    tokens: [
      { token: "--sidebar", foreground: "--sidebar-foreground", use: "An app sidebar, a step off the page." },
      { token: "--sidebar-primary", foreground: "--sidebar-primary-foreground", use: "The current item." },
      { token: "--sidebar-accent", foreground: "--sidebar-accent-foreground", use: "Hover on an item." },
      { token: "--sidebar-border", use: "Its edge and dividers." },
      { token: "--sidebar-ring", use: "Focus inside it." },
    ],
  },
]

/** The tokens that are not text pairs but must still stand out from the page (3:1). */
const nonText = new Set(["--input", "--ring", "--sidebar-ring", "--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"])

const root = process.cwd()
const rawCss = () => readFileSync(join(root, "app/globals.css"), "utf8")

/**
 * app/globals.css without its comments, as the registry ships it, for the page's
 * full-theme code block.
 */
export function themeCss() {
  return rawCss()
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .concat("\n")
}

function block(css: string, selector: string) {
  const start = css.indexOf("\n" + selector)
  if (start < 0) throw new Error(`No ${selector} block in globals.css`)
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("\n}", start))
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]))
}

type Lab = [number, number, number]

function oklabToLinear([L, a, b]: Lab) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => Math.min(1, Math.max(0, v)))
}

function linearToOklab([r, g, b]: number[]): Lab {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

/** A token's color as OKLab, or null when it is translucent or not a plain color. */
function resolve(value: string, theme: Record<string, string>, palette: Record<string, string>): Lab | null {
  value = value.trim()
  const ref = value.match(/^var\((--[\w-]+)\)$/)
  if (ref) {
    const next = theme[ref[1]] ?? palette[ref[1]]
    return next ? resolve(next, theme, palette) : null
  }
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map((d) => d + d) : hex[1].match(/../g)!
    return linearToOklab(
      digits.map((d) => {
        const c = parseInt(d, 16) / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      }),
    )
  }
  const oklch = value.match(/^oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)$/)
  if (oklch) {
    const [L, C, H] = [Number(oklch[1]) / 100, Number(oklch[2]), (Number(oklch[3]) * Math.PI) / 180]
    return [L, C * Math.cos(H), C * Math.sin(H)]
  }
  const mix = value.match(/^color-mix\(in oklab,\s*(var\([^)]+\))(?:\s+([\d.]+)%)?,\s*(var\([^)]+\))(?:\s+([\d.]+)%)?\)$/)
  if (mix) {
    const [a, b] = [resolve(mix[1], theme, palette), resolve(mix[3], theme, palette)]
    if (!a || !b) return null
    const p = mix[2] ? Number(mix[2]) / 100 : mix[4] ? 1 - Number(mix[4]) / 100 : 0.5
    return [0, 1, 2].map((i) => a[i] * p + b[i] * (1 - p)) as Lab
  }
  return null
}

function ratio(a: Lab, b: Lab) {
  const lum = (c: Lab) => {
    const [r, g, bl] = oklabToLinear(c)
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

export interface Contrast {
  /** Rounded down to one decimal, so 4.49 never shows as 4.5. */
  value: number
  /** 4.5 for text on its fill, 3 for a color that must stand out from the page. */
  needed: number
  /** For a color without a text pair: the page color or the text color, whichever
      reads better on it, to write the contrast in. */
  ink?: "--foreground" | "--background"
}

/**
 * The contrast each token is held to, in each mode: the text on its fill, or the
 * color on the page for focus rings, field borders and chart marks. Null for
 * decorative and translucent tokens (--border, --hairline).
 */
export function themeContrast() {
  const css = rawCss().replace(/\/\*[\s\S]*?\*\//g, "")
  const paletteCss = readFileSync(join(root, "node_modules/tailwindcss/theme.css"), "utf8")
  const palette = Object.fromEntries(
    [...paletteCss.matchAll(/(--color-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]),
  )
  const light = block(css, ":root,")
  const themes = { light, dark: { ...light, ...block(css, ".dark,") } }
  const result: Record<string, { light: Contrast | null; dark: Contrast | null }> = {}
  for (const { token, foreground } of themeGroups.flatMap((g) => g.tokens)) {
    const of = (theme: Record<string, string>): Contrast | null => {
      const other = foreground ?? (nonText.has(token) ? "--background" : null)
      if (!other || !theme[token] || !theme[other]) return null
      const [a, b] = [resolve(theme[token], theme, palette), resolve(theme[other], theme, palette)]
      if (!a || !b) return null
      const value = Math.floor(ratio(a, b) * 10) / 10
      if (foreground) return { value, needed: 4.5 }
      const text = theme["--foreground"] ? resolve(theme["--foreground"], theme, palette) : null
      return { value, needed: 3, ink: text && ratio(a, text) >= ratio(a, b) ? "--foreground" : "--background" }
    }
    result[token] = { light: of(themes.light), dark: of(themes.dark) }
  }
  return result
}
