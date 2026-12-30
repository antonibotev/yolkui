/**
 * Writes YolkUI's foundation boards for Elyx from the theme and the components:
 *
 *   design/1-guide/1-getting-started.elyx      how to get the code and read a board
 *   design/1-guide/2-tokens.elyx               how the tokens fit together
 *   design/1-guide/3-changelog.elyx            what changed in the boards
 *   design/2-foundations/1-colors.elyx         Tailwind's palette, every color token with its contrast,
 *                                              and every token on the row of the Tailwind color it uses
 *   design/2-foundations/2-typography.elyx     Tailwind's type scales, then the text roles components use
 *   design/2-foundations/3-spacing-radius.elyx the spacing steps, then the radius steps and who uses each
 *   design/2-foundations/4-shadows.elyx        the shadow tokens, light and dark
 *   design/2-foundations/5-icons.elyx          every Lucide glyph a component draws, at every size
 *
 * The numbers keep the files in the order a reader needs them, since Elyx lists them by name.
 *
 *   npm run elyx:foundations
 *
 * tests/elyx.test.ts fails while a board is stale.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { pathToFileURL } from "node:url"
import { docsGroups } from "@/lib/docs-nav"
import { camel, header, quote, roleText } from "./elyx-shared"
import { type Color, colorNames, dark, elyxColor, inline, light, number, palette, px, resolve, round, splitArgs, type } from "./elyx-tokens"

export const FOUNDATIONS_DIR = "design/2-foundations"
const PAD = 80
const RUN = "npm run elyx:foundations after a token or a component's glyphs change"

// Contrast, as WCAG measures it: sRGB, a translucent color laid over the page first.

function toRgb({ L, a, b }: Color) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.min(1, Math.max(0, c)))
  return linear.map((c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055))
}

function luminance(rgb: number[]) {
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** A color laid over an sRGB background. */
const over = (color: Color, under: number[]) => toRgb(color).map((c, i) => c * color.alpha + under[i] * (1 - color.alpha))

/** The contrast of text on a fill, the fill laid over the page. */
function contrast(text: Color, fill: Color, page: Color) {
  const ground = over(fill, toRgb(page))
  const [a, b] = [luminance(over(text, ground)), luminance(ground)]
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

const level = (ratio: number) => (ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "3:1" : "Below 3:1")
// A line or mark has only the 3:1 bar to clear.
const level3 = (ratio: number) => (ratio >= 3 ? "3:1" : "Below 3:1")
const ratioText = (ratio: number) => `${level(ratio)} ${ratio.toFixed(2)}`

// Text layers beyond the theme's roles.

type Font = { size: number; style?: string; family?: "sans" | "mono"; color?: string; width?: number | "fill"; extra?: string }
const text = (name: string, contents: string, { size, style = "Regular", family = "sans", color = "foreground", width, extra }: Font) =>
  `${name} = text { contents: ${quote(contents)},${width === "fill" ? " width: 100%," : width ? ` width: ${width}px,` : ""} fill: ${color.startsWith("oklch") ? color : `colors.colors.${color}`}, font-family: ${family === "mono" ? '"Paper Mono"' : '"Inter Variable"'}, font-size: ${size}, font-style: ${quote(style)}${extra ? `, ${extra}` : ""} }`

const mono = (name: string, contents: string, width?: number) => text(name, contents, { size: 13, family: "mono", width })
const small = (name: string, contents: string, width?: number | "fill") => text(name, contents, { size: 13, color: "muted-foreground", width })

const indent = (lines: string, by: string) =>
  lines
    .split("\n")
    .map((line) => (line ? by + line : line))
    .join("\n")

/** Put in a row's props to line its children up at the top. */
const TOP = "top-aligned"

/** A frame that stacks its children; the children are written inside it. */
function stack(name: string, direction: "row" | "column", gap: number, children: string[], props: string[] = [], body: string[] = []) {
  return [
    `${name} = frame {`,
    ...props.filter((prop) => prop !== TOP).map((prop) => `  ${prop},`),
    `  layout: {direction: .${direction}, item-gap: ${gap}px${direction === "row" ? `, align-items: .${props.includes(TOP) ? "start" : "center"}` : ""}},`,
    `  children: [${children.join(", ")}],`,
    ...(body.length ? ["", ...body.map((part) => indent(part, "  "))] : []),
    `}`,
  ].join("\n")
}

/** A section's title as the Paper boards set it, with a fact on the right after a "|". */
function sectionTitle(label: string, width: number) {
  const [name, fact] = label.split("|")
  if (!fact) return text("label", name, { size: 20, width })
  return stack("label", "row", 16, ["name", "fact"], [`width: ${width}px`], [
    text("name", name, { size: 20, width: width - 416 }),
    text("fact", fact, { size: 12, color: "muted-foreground", width: 400, extra: "align: .right" }),
  ])
}

/** A token name in a small gray chip, as the Paper boards show tokens. */
const chip = (name: string, contents: string) =>
  stack(name, "row", 0, ["chip"], [`padding: [2px, 6px]`, `corner-radius: 4px`, `fill: colors.colors.muted`, `border: {color: opacity(colors.colors.foreground, 6%), width: 1px, position: .inside}`], [
    text("chip", contents, { size: 12, family: "mono" }),
  ])
/** Table text in the body size: a step in medium, a value in regular, a note muted. */
const cell = (name: string, contents: string, kind: "step" | "value" | "note", width?: number | "fill") =>
  text(name, contents, { size: 14, style: kind === "step" ? "Medium" : "Regular", color: kind === "note" ? "muted-foreground" : "foreground", width })

/** A board: a title and a lead, then sections, each under a label. */
function board(name: string, title: string, lead: string, width: number, sections: string[][], options: { left?: number; dark?: boolean } = {}) {
  const inner = width - 2 * PAD
  const sectionNames = sections.map((_, index) => `section${index + 1}`)
  return [
    ...(options.dark ? ["@with-context(appearance=dark)"] : []),
    stack(
      name,
      "column",
      80,
      ["intro", ...sectionNames],
      [`left: ${options.left ?? 0}px`, `top: 0px`, `width: ${width}px`, `fill: colors.colors.background`, `padding: [${PAD}px, ${PAD}px]`],
      [
        stack("intro", "column", 12, ["title", "lead"], [`width: ${inner}px`], [roleText("title", title, "h3", "foreground", inner), roleText("lead", lead, "body-sm", "muted-foreground", inner)]),
        ...sections.map(([label, ...parts], index) =>
          stack(sectionNames[index], "column", 24, ["label", ...parts.map((_, i) => `part${i + 1}`)], [`width: ${inner}px`], [
            sectionTitle(label, inner),
            ...parts.map((part, i) => part.replace(/^(\S+) =/, `part${i + 1} =`)),
          ]),
        ),
      ],
    ),
  ].join("\n")
}

/** A table: a row of column names over rows of cells, each column a fixed width but the last. */
function table(columns: [string, number][], rows: { name: string; cells: string[] }[], rowHeight = 56, { pad = 8, head: showHead = true } = {}) {
  const cell = (name: string, content: string, index: number) => {
    const width = columns[index][1]
    return stack(name, "row", 0, ["content"], [width ? `width: ${width}px` : `width: 100%`, `min-height: ${rowHeight}px`], [content.replace(/^(\S+) =/, "content =")])
  }
  const head = stack(
    "head",
    "row",
    16,
    columns.map((_, i) => `column${i + 1}`),
    [`width: 100%`],
    columns.map(([label, width], i) => small(`column${i + 1}`, label, width || "fill")),
  )
  const body = rows.map((row) =>
    stack(camel(row.name), "row", 16, row.cells.map((_, i) => `cell${i + 1}`), [`width: 100%`, `padding: [${pad}px, 0px]`, `border: {color: colors.colors.border, width: 1px, sides: [.top]}`], row.cells.map((content, i) => cell(`cell${i + 1}`, content, i))),
  )
  return stack("table", "column", 0, [...(showHead ? ["head"] : []), ...rows.map((row) => camel(row.name))], [`width: 100%`], [...(showHead ? [head] : []), ...body])
}

/** Component titles by file name, from the docs navigation. */
const titles: Record<string, string> = Object.fromEntries(
  docsGroups.flatMap((group) => group.pages).map((page) => [page.href.split("/").pop()!, page.title]),
)
const componentFiles = readdirSync("components/ui")
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => ({ slug: file.replace(/\.tsx$/, ""), source: readFileSync(`components/ui/${file}`, "utf8") }))
const titleOf = (slug: string) => titles[slug] ?? slug.replace(/(^|-)(\w)/g, (_, dash: string, letter: string) => (dash ? " " : "") + letter.toUpperCase())
export const foundationFiles: Record<string, string> = {}

// The colors page holds three boards left to right, as the Paper page does: the
// palette, the semantic colors and the colors by primitive, each light beside dark.
const BETWEEN = 160
const PALETTE_WIDTH = 1440
const COLORS_WIDTH = 1200
const SEMANTIC_LEFT = PALETTE_WIDTH + BETWEEN
const PRIMITIVE_LEFT = SEMANTIC_LEFT + 2 * COLORS_WIDTH + PAD + BETWEEN
const colorsPage: { semantic: string[]; primitive: string[] } = { semantic: [], primitive: [] }

// Colors: the tokens in the groups components use them in, light and dark, each with
// the Tailwind colors behind it and the contrast of the text or mark that goes on it.

{
  const WIDTH = COLORS_WIDTH
  type Row =
    // A fill and the text on it.
    | { kind: "pair"; tokens: string[]; text: string }
    // A line or mark on a fill: a border on the page, a chart mark, a separator.
    | { kind: "on"; tokens: string[]; ground: string; line?: boolean }
    // Text faded at rest, as Button draws it.
    | { kind: "button"; name: string; fill: string; text: string; alpha: [number, number] }
    // Drawn over a fill as a ring, an edge or a shadow, so it has no contrast of its own.
    | { kind: "translucent"; tokens: string[]; ground: string; draw: "ring" | "edge" | "lift" }

  const pairs = (tokens: string[], text: string): Row[] => tokens.map((token) => ({ kind: "pair", tokens: [token], text }))
  const onPage = (tokens: string[]): Row[] => tokens.map((token) => ({ kind: "on", tokens: [token], ground: "background" }))

  // Button's resting text, read from its classes: text-x/75 dark:text-x/85.
  const button = readFileSync("components/ui/button.tsx", "utf8")
  const variant = (name: string) => {
    const body = button.match(new RegExp(`\\n\\s+"?${name}"?: \\[([\\s\\S]*?)\\n\\s+\\],`))![1]
    const light = body.match(/(?<![:\w-])text-([\w-]+)\/(\d+)/)!
    const dark = body.match(/dark:text-([\w-]+)\/(\d+)/)
    return { text: light[1], alpha: [Number(light[2]) / 100, Number((dark ?? light)[2]) / 100] as [number, number] }
  }
  const buttonRow = (name: string, variants: string[], fill: string): Row => ({ kind: "button", name, fill, ...variant(variants[0]) })

  const groups: { title: string; note: string; rows: Row[] }[] = [
    {
      title: "Surfaces",
      note: "The page, cards, popups and the lines between them.",
      rows: [
        { kind: "pair", tokens: ["background"], text: "foreground" },
        { kind: "pair", tokens: ["card", "popover"], text: "card-foreground" },
        { kind: "pair", tokens: ["muted"], text: "muted-foreground" },
        ...onPage(["border", "input", "ring", "input-action"]),
      ],
    },
    {
      title: "Neutral fills",
      note: "Buttons, menus and fields at rest, hover and press.",
      rows: [
        ...pairs(["primary", "primary-hover", "primary-active"], "primary-foreground"),
        ...pairs(["secondary", "secondary-hover", "secondary-active"], "secondary-foreground"),
        ...pairs(["accent", "accent-active"], "accent-foreground"),
        ...pairs(["soft", "soft-hover", "soft-active"], "soft-foreground"),
      ],
    },
    {
      title: "Color fills",
      note: "The action color, the brand and the four status colors.",
      rows: [
        ...pairs(["accent-primary", "accent-primary-hover", "accent-primary-active"], "accent-primary-foreground"),
        ...pairs(["brand", "brand-hover", "brand-active"], "brand-foreground"),
        ...pairs(["destructive", "destructive-hover", "destructive-active"], "destructive-foreground"),
        ...pairs(["success", "success-hover"], "success-foreground"),
        ...pairs(["warning", "warning-hover"], "warning-foreground"),
        ...pairs(["info", "info-hover"], "info-foreground"),
      ],
    },
    {
      title: "Subtle",
      note: "A quiet tint for status in dense lists: badges and alerts.",
      rows: ["brand", "accent", "success", "info", "warning", "destructive"].flatMap((name) => pairs([`${name}-subtle`], `${name}-subtle-foreground`)),
    },
    {
      title: "Button text at rest",
      note: "Faded at rest, full strength on hover, press and focus.",
      rows: [
        buttonRow("default", ["default"], "primary"),
        buttonRow("secondary", ["secondary"], "secondary"),
        buttonRow("outline · ghost · link", ["outline"], "background"),
        buttonRow("soft", ["soft"], "soft"),
        buttonRow("destructive", ["destructive"], "destructive"),
        buttonRow("accent · accent-soft", ["accent"], "accent-primary"),
        buttonRow("brand · brand-soft", ["brand"], "brand"),
      ],
    },
    {
      title: "Translucent",
      note: "Rings, edges and shadow, drawn on the fill they sit on.",
      rows: [
        { kind: "translucent", tokens: ["hairline"], ground: "card", draw: "ring" },
        { kind: "translucent", tokens: ["soft-ring"], ground: "soft", draw: "ring" },
        { kind: "translucent", tokens: ["soft-ring-hover"], ground: "soft", draw: "ring" },
        { kind: "translucent", tokens: ["soft-edge"], ground: "soft", draw: "edge" },
        { kind: "translucent", tokens: ["soft-edge-hover"], ground: "soft", draw: "edge" },
        { kind: "translucent", tokens: ["soft-lift"], ground: "soft", draw: "lift" },
        { kind: "translucent", tokens: ["accent-soft-ring"], ground: "accent-primary", draw: "ring" },
        { kind: "translucent", tokens: ["accent-soft-edge"], ground: "accent-primary", draw: "edge" },
        { kind: "translucent", tokens: ["brand-soft-ring"], ground: "brand", draw: "ring" },
        { kind: "translucent", tokens: ["brand-soft-edge"], ground: "brand", draw: "edge" },
      ],
    },
    {
      title: "Separators",
      note: "The line between two buttons in a group, against their fill.",
      rows: ["primary", "secondary", "destructive", "accent-primary", "brand"].map((fill): Row => ({ kind: "on", tokens: [`${fill}-separator`], ground: fill, line: true })),
    },
    { title: "Charts", note: "The first three are the furthest apart, and red comes last. On a light page cyan, amber and green are under 3:1, so the text beside a chart holds the values too.", rows: onPage(["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-line", "chart-line-hover"]) },
    {
      title: "Controls",
      note: "Colors one control owns: the segment track, the switch, a pressed toggle, the outline button.",
      rows: [
        { kind: "on", tokens: ["segment-indicator"], ground: "segment-track" },
        ...onPage(["segment-track"]),
        { kind: "on", tokens: ["switch-thumb"], ground: "switch-track" },
        { kind: "on", tokens: ["switch-thumb-checked"], ground: "primary" },
        ...onPage(["switch-track", "switch-track-hover", "switch-track-active", "switch-on-hover", "switch-on-active", "switch-ring", "switch-thumb-ring", "switch-thumb-edge"]),
        ...onPage(["toggle-active", "outline-border", "outline-fill", "outline-fill-active"]),
      ],
    },
    {
      title: "Sidebar",
      note: "The sidebar's own surface, named as shadcn names it.",
      rows: [
        ...pairs(["sidebar"], "sidebar-foreground"),
        ...pairs(["sidebar-primary"], "sidebar-primary-foreground"),
        ...pairs(["sidebar-accent"], "sidebar-accent-foreground"),
        { kind: "on", tokens: ["sidebar-border"], ground: "sidebar" },
        { kind: "on", tokens: ["sidebar-ring"], ground: "sidebar" },
      ],
    },
  ]

  // A token no group names lands in its own group, so the board never drops one.
  const names = colorNames.map((token) => token.slice(2))
  const shown = new Set(
    groups.flatMap((group) =>
      group.rows.flatMap((row) => (row.kind === "button" ? [row.fill, row.text] : row.kind === "pair" ? [...row.tokens, ...row.tokens.map((token) => `${token}-foreground`), row.text] : row.tokens)),
    ),
  )
  const rest = names.filter((name) => !shown.has(name))
  if (rest.length) groups.push({ title: "Other", note: "Tokens not in a group yet.", rows: onPage(rest) })

  /** A value as Tailwind colors, written short: gray-800+700, gray-100 25% + gray-200, gray-950 · 12%, = soft. */
  const primitives = (value: string): string => {
    value = value.trim()
    const color = value.match(/^var\(--color-([\w-]+)\)$/)
    if (color) return color[1]
    const alias = value.match(/^var\(--([\w-]+)\)$/)
    if (alias) return `= ${alias[1]}`
    const alpha = value.match(/^--alpha\((.+)\s\/\s([\d.]+%)\)$/)
    if (alpha) return `${primitives(alpha[1])} · ${alpha[2]}`
    const mix = value.match(/^color-mix\(in oklab,\s*(.+)\)$/)
    if (mix) {
      const parts = splitArgs(mix[1]).map((part) => {
        const share = part.match(/\s([\d.]+%)$/)
        return { name: primitives(share ? part.slice(0, share.index) : part), share: share?.[1] }
      })
      if (parts.some((part) => part.share)) return parts.map((part) => (part.share ? `${part.name} ${part.share}` : part.name)).join(" + ")
      const [a, b] = parts.map((part) => part.name)
      const family = a.match(/^([a-z]+)-\d+$/)?.[1]
      return family && b.startsWith(`${family}-`) ? `${a}+${b.slice(family.length + 1)}` : `${a}+${b}`
    }
    return value
  }
  // Primitives that are already a token's own name say what they point to.
  const shortOf = (theme: Record<string, string>, name: string): string => {
    const short = primitives(theme[`--${name}`])
    const alias = short.match(/^= ([\w-]+)$/)
    return alias && theme[`--${alias[1]}`] ? `${shortOf(theme, alias[1])}` : short
  }

  // The ring each raised fill wears.
  const ringOf: Record<string, string> = { soft: "soft-ring", "accent-primary": "accent-soft-ring", brand: "brand-soft-ring" }

  const LEVEL_TONE: Record<string, string> = { AAA: "success", AA: "info", "3:1": "warning", "Below 3:1": "secondary" }
  const badge = (label: string) => {
    const tone = LEVEL_TONE[label]
    const [fill, ink] = tone === "secondary" ? ["secondary", "secondary-foreground"] : [`${tone}-subtle`, `${tone}-subtle-foreground`]
    return stack("level", "row", 0, ["label"], [`padding: [3px, 7px]`, `corner-radius: 6px`, `fill: colors.colors.${fill}`], [text("label", label, { size: 12, style: "Medium", color: ink })])
  }

  const COLUMNS: [string, number][] = [["Sample", 104], ["Token", 220], ["Primitives", 360], ["Contrast", 80], ["Level", 0]]
  const side = (isDark: boolean) => {
    const theme = isDark ? dark : light
    const at = (name: string) => resolve(theme[`--${name}`], theme)!
    const page = at("background")
    const edgeOffset = px("var(--soft-edge-offset)", theme)
    const swatch = (fill: string, extra: string[] = [], children: string[] = [], body: string[] = []) =>
      stack("sample", "column", 0, children, [`width: 104px`, `height: 64px`, `padding: [10px, 10px]`, `corner-radius: 8px`, `fill: colors.colors.${fill}`, `border: {color: colors.colors.hairline, width: 1px, position: .inside}`, ...extra], body)
    const aa = (ink: string) => [text("aa", "Aa", { size: 12, color: ink })]

    const rows = (group: (typeof groups)[number]) =>
      group.rows.map((row) => {
        let sample: string, name: string, source: string, grade: string
        let ratio: number | undefined
        if (row.kind === "pair") {
          name = row.tokens.join(" · ")
          sample = swatch(row.tokens[0], [], ["aa"], aa(row.text))
          source = `${shortOf(theme, row.tokens[0])} / ${shortOf(theme, row.text)}`
          ratio = contrast(at(row.text), at(row.tokens[0]), page)
          grade = level(ratio)
        } else if (row.kind === "on") {
          name = row.tokens.join(" · ")
          sample = row.line
            ? swatch(row.ground, [`layout: {direction: .row, justify-content: .center}`, `padding: [0px, 0px]`], ["line"], [`line = frame { width: 1px, height: 100%, fill: colors.colors.${row.tokens[0]} }`])
            : swatch(row.tokens[0])
          source = `${shortOf(theme, row.tokens[0])} on ${shortOf(theme, row.ground)}`
          ratio = contrast(at(row.tokens[0]), at(row.ground), page)
          grade = level3(ratio)
        } else if (row.kind === "button") {
          const alpha = row.alpha[isDark ? 1 : 0]
          name = row.name
          const ink = at(row.text)
          sample = swatch(row.fill, [], ["aa"], [text("aa", "Aa", { size: 12, color: elyxColor({ ...ink, alpha }) })])
          source = `${shortOf(theme, row.text)} · ${Math.round(alpha * 100)}% on ${shortOf(theme, row.fill)}`
          ratio = contrast({ ...ink, alpha }, at(row.fill), page)
          grade = level(ratio)
        } else {
          name = row.tokens[0]
          const token = `colors.colors.${row.tokens[0]}`
          // Each drawn as the component draws it: a ring alone, an edge inside its ring, a lift under it.
          const ring = `border: {color: colors.colors.${ringOf[row.ground] ?? "hairline"}, width: 1px, position: .inside}`
          const effects =
            row.draw === "ring"
              ? [`border: {color: ${token}, width: 1px, position: .inside}`]
              : row.draw === "edge"
                ? [ring, `shadow: [{inner-shadow: {offset: [0px, ${edgeOffset}px], blur-radius: 0px, spread: 0px, color: ${token}}}]`]
                : [ring, `shadow: [{drop-shadow: {offset: [0px, 1px], blur-radius: 3px, spread: 0px, color: ${token}}}]`]
          sample = stack("sample", "column", 0, [], [`width: 104px`, `height: 64px`, `corner-radius: 8px`, `fill: colors.colors.${row.ground}`, ...effects])
          const where = row.draw === "edge" ? (edgeOffset < 0 ? " · bottom edge" : " · top edge") : row.draw === "lift" ? " · drop shadow" : ""
          source = `${shortOf(theme, row.tokens[0])}${where}`
          grade = "Below 3:1"
        }
        return {
          name: `row-${name.replace(/ · /g, "-")}`,
          cells: [sample, text("token", name, { size: 14, style: "Medium" }), text("source", source, { size: 14, color: "muted-foreground" }), text("ratio", ratio === undefined ? "—" : ratio.toFixed(2), { size: 14, style: "Medium" }), badge(grade)],
        }
      })

    const sections = groups.map((group) => {
      const heading = stack("heading", "row", 12, ["title", "note"], [`width: 100%`], [
        text("title", group.title, { size: 20, style: "Medium" }),
        small("note", group.note),
      ])
      return stack(camel(group.title.toLowerCase().replace(/ /g, "-")), "column", 12, ["heading", "table"], [`width: 100%`], [heading, table(COLUMNS, rows(group), 76)])
    })
    const list = stack("groups", "column", 56, groups.map((group) => camel(group.title.toLowerCase().replace(/ /g, "-"))), [`width: 100%`], sections)

    const legend = stack(
      "legend",
      "row",
      32,
      ["aaa", "aa", "large", "below"],
      [`width: 100%`, TOP],
      [
        ["aaa", "AAA", "Any text, at any size."],
        ["aa", "AA", "Body text and button labels. The WCAG minimum for normal text."],
        ["large", "3:1", "Large text (24px, or 19px bold) and UI parts: icons, input borders, focus rings, chart marks."],
        ["below", "Below 3:1", "Dividers and subtle fills only. Never use it for text or controls."],
      ].map(([key, label, note]) => stack(key, "column", 10, ["level", "note"], [`width: 236px`], [badge(label), small("note", note, 236)])),
    )

    return board(
      isDark ? "semanticDark" : "semantic",
      isDark ? "Semantic colors, dark" : "Semantic colors",
      isDark
        ? "The same tokens in dark mode. Components switch to these by themselves."
        : "The color tokens that components use. Each one points at a Tailwind color and has a second value for dark mode, so you change a theme in one place. Each row shows the token, the Tailwind colors behind it, the text color that goes on it and the contrast between the two.",
      WIDTH,
      [
        ["Contrast levels", legend],
        [isDark ? "Dark" : "Light", list],
      ],
      { left: SEMANTIC_LEFT + (isDark ? WIDTH + PAD : 0), dark: isDark },
    )
  }
  colorsPage.semantic = [side(false), side(true)]
}

// Colors by primitive: every token on the row of the Tailwind color it uses, so a new
// theme can be made row by row.

{
  const WIDTH = COLORS_WIDTH
  const TILE = 104
  const ROLES: Record<string, string> = { amber: "brand", blue: "accent", rose: "destructive", emerald: "success", orange: "warning", indigo: "info", violet: "chart" }
  const ORDER = ["gray", "amber", "blue", "rose", "emerald", "orange", "indigo", "violet"]
  const names = colorNames.map((token) => token.slice(2))

  type Primitive = { names: string[]; shares?: [number, number]; alpha: number }
  /** The Tailwind colors a value comes down to, through any token it points at. */
  const primitive = (value: string, theme: Record<string, string>): Primitive => {
    value = value.trim()
    if (value === "transparent") return { names: ["transparent"], alpha: 0 }
    const color = value.match(/^var\(--color-([\w-]+)\)$/)
    if (color) return { names: [color[1]], alpha: 1 }
    const token = value.match(/^var\((--[\w-]+)\)$/)
    if (token) return primitive(theme[token[1]], theme)
    const alpha = value.match(/^--alpha\((.+)\s\/\s([\d.]+)%\)$/)
    if (alpha) {
      const inner = primitive(alpha[1], theme)
      return { ...inner, alpha: inner.alpha * (Number(alpha[2]) / 100) }
    }
    const mix = value.match(/^color-mix\(in oklab,\s*(.+)\)$/)
    if (mix) {
      const parts = splitArgs(mix[1]).map((part) => {
        const share = part.match(/\s([\d.]+)%$/)
        return { value: share ? part.slice(0, share.index) : part, share: share ? Number(share[1]) : undefined }
      })
      // Mixed with transparent: the same color, fainter.
      const clear = parts.findIndex((part) => part.value.trim() === "transparent")
      if (clear >= 0) {
        const other = parts[1 - clear]
        const inner = primitive(other.value, theme)
        return { ...inner, alpha: inner.alpha * ((other.share ?? (parts[clear].share !== undefined ? 100 - parts[clear].share! : 50)) / 100) }
      }
      const [a, b] = parts.map((part) => primitive(part.value, theme))
      const first = parts[0].share ?? (parts[1].share !== undefined ? 100 - parts[1].share : undefined)
      return { names: [...a.names, ...b.names], shares: first !== undefined ? [first, 100 - first] : undefined, alpha: 1 }
    }
    throw new Error(`No Tailwind color in ${value}`)
  }

  const familyOf = (name: string) => name.match(/^([a-z]+)-\d+$/)?.[1] ?? "gray"
  const label = ({ names: [a, b], shares, alpha }: Primitive) => {
    let text = a
    if (b) text += familyOf(a) === familyOf(b) && /\d$/.test(b) ? ` + ${b.split("-").pop()}` : ` + ${b}`
    if (shares) text += ` (${shares[0]}/${shares[1]})`
    if (alpha < 1 && a !== "transparent") text += ` · ${round(alpha * 100, 1)}%`
    return text
  }

  const side = (isDark: boolean) => {
    const theme = isDark ? dark : light
    const rows = new Map<string, { label: string; group: string; lightness: number; tokens: string[] }>()
    for (const name of names) {
      const found = primitive(theme[`--${name}`], theme)
      const text = label(found)
      const group = found.alpha < 1 ? "translucent" : familyOf(found.names[0])
      const row = rows.get(text) ?? { label: text, group, lightness: resolve(theme[`--${name}`], theme)!.L, tokens: [] }
      row.tokens.push(name)
      rows.set(text, row)
    }
    const groups = [...new Set([...rows.values()].map((row) => row.group))].sort((a, b) => {
      const rank = (group: string) => (group === "translucent" ? 99 : ORDER.includes(group) ? ORDER.indexOf(group) : 50)
      return rank(a) - rank(b) || a.localeCompare(b)
    })

    const tile = (token: string, translucent: boolean) =>
      stack(camel(token), "column", 8, ["swatch", "name"], [`width: ${TILE}px`], [
        stack("swatch", "column", 0, [], [
          `width: ${TILE}px`,
          `height: 64px`,
          `corner-radius: 8px`,
          translucent ? `fill: [{image: {ref: ${isDark ? "checkerDark" : "checker"}, sizing: .fill}}, {color: colors.colors.${token}}]` : `fill: colors.colors.${token}`,
          `border: {color: colors.colors.hairline, width: 1px, position: .inside}`,
        ]),
        text("name", token, { size: 12, style: "Medium", width: TILE }),
      ])

    const sections = groups.map((group) => {
      const inGroup = [...rows.values()]
        .filter((row) => row.group === group)
        .sort((a, b) => (group === "translucent" ? a.label.localeCompare(b.label, "en", { numeric: true }) : a.lightness - b.lightness))
      const title = group === "translucent" ? "Translucent" : `${group[0].toUpperCase()}${group.slice(1)}${ROLES[group] ? ` · ${ROLES[group]}` : ""}`
      const rowFrames = inGroup.map((row, index) =>
        stack(`row${index + 1}`, "row", 24, ["primitive", "tokens"], [`width: 100%`, TOP], [
          text("primitive", row.label, { size: 14, style: "Medium", width: 150 }),
          [
            `tokens = frame {`,
            `  width: ${6 * TILE + 5 * 12}px,`,
            `  layout: {grid: {columns: [${Array(6).fill(`${TILE}px`).join(", ")}], column-gap: 12px, row-gap: 16px}},`,
            `  children: [${row.tokens.map(camel).join(", ")}],`,
            ``,
            ...row.tokens.map((token) => indent(tile(token, group === "translucent"), "  ")),
            `}`,
          ].join("\n"),
        ]),
      )
      return stack(camel(group), "column", 24, ["title", ...inGroup.map((_, index) => `row${index + 1}`)], [`width: 100%`], [
        text("title", title, { size: 20 }),
        ...rowFrames,
      ])
    })
    const list = stack("groups", "column", 56, groups.map(camel), [`width: 100%`], sections)
    return board(
      isDark ? "primitiveDark" : "primitive",
      isDark ? "Colors by primitive, dark" : "Colors by primitive",
      isDark
        ? "The same rows in dark mode, where tokens share colors differently."
        : "Every color token, grouped by the Tailwind color it uses and sorted dark to light. Tokens that share a color sit on the same row. When you make a new theme, work row by row: every token in a row uses the same color, so they change together.",
      WIDTH,
      [[isDark ? "Dark" : "Light", list]],
      { left: PRIMITIVE_LEFT + (isDark ? WIDTH + PAD : 0), dark: isDark },
    )
  }
  colorsPage.primitive = [side(false), side(true)]
}

// The checkerboard a translucent token shows over, one for each mode.
const checker = (ground: string, square: string) => {
  const squares = []
  for (let y = 0; y < 64; y += 8) for (let x = (y / 8) % 2 ? 8 : 0; x < 104; x += 16) squares.push(`<rect x="${x}" y="${y}" width="8" height="8"/>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="104" height="64" viewBox="0 0 104 64"><rect width="104" height="64" fill="${ground}"/><g fill="${square}">${squares.join("")}</g></svg>\n`
}
foundationFiles["checker.svg"] = checker("#ffffff", "#e5e7eb")
foundationFiles["checker-dark.svg"] = checker("#030712", "#1f2937")

// Palette: Tailwind's colors, each with the black or white text that reads better on it.

{
  const WIDTH = PALETTE_WIDTH
  const STEPS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"]
  const byTheme = [...new Set(Object.keys(palette).map((token) => token.match(/^--color-([a-z]+)-950$/)?.[1]).filter(Boolean))] as string[]
  // The grays first, as Tailwind's docs list them: they come after the hues in theme.css.
  const families = [...byTheme.slice(byTheme.indexOf("rose") + 1), ...byTheme.slice(0, byTheme.indexOf("rose") + 1)]
  // The families the theme takes its colors from.
  const roles: Record<string, string> = { gray: "Neutral", orange: "Warning", amber: "Brand", emerald: "Success", blue: "Accent", indigo: "Info", rose: "Destructive" }
  const black = resolve("#000", {})!
  const white = resolve("#fff", {})!
  const rows = families.map((family) => {
    const swatches = STEPS.map((step) => {
      const color = resolve(palette[`--color-${family}-${step}`], palette)!
      const [onBlack, onWhite] = [contrast(black, color, white), contrast(white, color, white)]
      const best = onBlack >= onWhite ? { ink: elyxColor(black), ratio: onBlack } : { ink: elyxColor(white), ratio: onWhite }
      return stack(`step${step}`, "column", 6, ["swatch", "step"], [`width: 96px`], [
        stack("swatch", "column", 0, ["ratio"], [`width: 96px`, `height: 56px`, `padding: [8px, 8px]`, `corner-radius: 6px`, `fill: ${elyxColor(color)}`], [
          text("ratio", ratioText(best.ratio), { size: 11, color: best.ink }),
        ]),
        small("step", step),
      ])
    })
    const name = stack("name", "column", 2, roles[family] ? ["family", "role"] : ["family"], [`width: 120px`], [
      text("family", family, { size: 13, style: "Medium" }),
      ...(roles[family] ? [small("role", roles[family])] : []),
    ])
    return stack(family, "row", 8, ["name", ...STEPS.map((step) => `step${step}`)], [`width: 100%`], [name, ...swatches])
  })
  const list = stack("families", "column", 20, families, [`width: 100%`], rows)
  foundationFiles["1-colors.elyx"] = [
    ...header("scripts/elyx-foundations.ts", "app/globals.css, Tailwind's theme.css and Button's resting text", RUN, [
      `import "design/2-foundations/checker.svg" as checker`,
      `import "design/2-foundations/checker-dark.svg" as checkerDark`,
    ]),
    "",
    board(
      "palette",
      "Colors",
      "Tailwind's palette: the values every color token points to. Each swatch shows black or white text, whichever reads better, with its contrast.",
      WIDTH,
      [["Primitives", list]],
    ),
    "",
    ...colorsPage.semantic.flatMap((part) => [part, ""]),
    ...colorsPage.primitive.flatMap((part) => [part, ""]),
  ].join("\n")
}

// Typography: Tailwind's scales on one board, the text roles components use on the
// next, as the Paper page has them.

{
  const WIDTH = 1440
  const BRAND = "Grumpy wizards make a toxic brew"
  const styleOf: Record<number, string> = { 100: "Thin", 200: "ExtraLight", 300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black" }
  const pxText = (value: number) => `${round(value, 3)}px`
  const steps = (prefix: string) => Object.keys(palette).filter((token) => token.startsWith(prefix) && !token.includes("--", 2))

  // Font size: each step with its paired line height; the big steps get shorter samples.
  // A size has a paired line height; --text-shadow-* has none.
  const sizes = steps("--text-").filter((token) => palette[`${token}--line-height`])
  const shorter: Record<string, string> = { "5xl": "Grumpy wizards make a brew", "6xl": "Grumpy wizards brew", "7xl": "Grumpy wizards", "8xl": "Grumpy Yolk", "9xl": "YolkUI" }
  const sizeTable = table(
    [["Step", 160], ["Size", 200], ["Line height", 160], ["Sample", 0]],
    sizes.map((token) => {
      const step = token.slice(7)
      const size = px(palette[token], palette)
      const height = palette[`${token}--line-height`]
      const ratio = number(height)
      return {
        name: `size-${step}`,
        cells: [
          small("step", step),
          small("size", `${palette[token]} · ${pxText(size)}`),
          small("height", height.trim() === "1" ? `1 · ${pxText(size)}` : pxText(size * ratio)),
          text("sample", shorter[step] ?? BRAND, { size, width: "fill", extra: `line-height: ${round(ratio, 4)}` }),
        ],
      }
    }),
  )

  const weightTable = table(
    [["Step", 160], ["Value", 200], ["Sample", 0]],
    steps("--font-weight-").map((token) => ({
      name: `weight-${token.slice(14)}`,
      cells: [small("step", token.slice(14)), small("value", palette[token]), text("sample", BRAND, { size: 24, style: styleOf[Number(palette[token])], width: "fill" })],
    })),
  )

  const trackingTable = table(
    [["Step", 110], ["Value", 110], ["Sample", 0]],
    steps("--tracking-").map((token) => ({
      name: `tracking-${token.slice(11)}`,
      cells: [
        small("step", token.slice(11)),
        small("value", palette[token].replace("-", "−")),
        text("sample", "Yolk design system", { size: 20, width: "fill", extra: `letter-spacing: ${round(number(palette[token]) * 100, 2)}%` }),
      ],
    })),
  )

  const leadingTable = table(
    [["Step", 110], ["Value", 110], ["Sample", 0]],
    steps("--leading-").map((token) => ({
      name: `leading-${token.slice(10)}`,
      cells: [
        small("step", token.slice(10)),
        small("value", palette[token]),
        text("sample", "Copy-paste components you own. Nothing hides in a package you cannot edit.", { size: 14, width: "fill", extra: `line-height: ${palette[token]}` }),
      ],
    })),
    80,
  )
  const half = (WIDTH - 2 * PAD - 48) / 2
  const pair = stack("pair", "row", 48, ["tracking", "leading"], [`width: 100%`, TOP], [
    stack("tracking", "column", 16, ["title", "table"], [`width: ${half}px`], [text("title", "Tracking", { size: 20 }), trackingTable]),
    stack("leading", "column", 16, ["title", "table"], [`width: ${half}px`], [text("title", "Leading", { size: 20 }), leadingTable]),
  ])

  const familyTable = table(
    [["Family", 160], ["Token", 200], ["Set to", 240], ["Sample", 0]],
    [
      { name: "family-sans", cells: [small("family", "sans"), mono("token", "--font-sans"), small("value", "Inter · site and components"), text("sample", `${BRAND} 0123`, { size: 24, width: "fill" })] },
      { name: "family-mono", cells: [small("family", "mono"), mono("token", "--font-mono"), small("value", "Paper Mono · code only"), text("sample", "Grumpy wizards brew 0123", { size: 24, family: "mono", width: "fill" })] },
      {
        name: "family-serif",
        cells: [small("family", "serif"), mono("token", "--font-serif"), small("value", "Tailwind default · not used"), `sample = text { contents: ${quote(`${BRAND} 0123`)}, width: 100%, fill: colors.colors.foreground, font-family: "Georgia", font-size: 24, font-style: "Regular" }`],
      },
    ],
    72,
  )

  const scales = board(
    "typography",
    "Typography",
    `Tailwind's type scale: ${sizes.length} sizes with their paired line heights, ${steps("--font-weight-").length} weights, ${steps("--tracking-").length} tracking and ${steps("--leading-").length} leading steps, and three families. Every YolkUI text role uses one of them. Samples use Inter, the font of the site and the components. Paper Mono sets code only.`,
    WIDTH,
    [
      ["Font size", sizeTable],
      ["Font weight", weightTable],
      ["Tracking and leading", pair],
      ["Font family", familyTable],
    ],
  )

  // Text roles, in the groups components use them in.
  const roleGroups: { title: string; note: string; roles: string[]; sample: (role: string) => string }[] = [
    { title: "Headings", note: "Page and section titles, from the largest down.", roles: ["display", "h1", "h2", "h3", "h4", "h5", "h6"], sample: (role) => ({ display: "Grumpy wizards", h1: "Grumpy wizards make a brew" })[role] ?? BRAND },
    { title: "Body", note: "Running text: paragraphs, descriptions, cells.", roles: ["body-lg", "body", "body-sm"], sample: () => "Copy-paste components you own. Nothing hides in a package you cannot edit." },
    {
      title: "Labels and small text",
      note: "Controls, field labels, captions and group titles. The mono overline adds the mono face and capitals; the text itself stays in normal case, so screen readers and copying get it as written.",
      roles: ["label", "label-sm", "caption", "overline", "overline-mono"],
      sample: (role) => ({ caption: "Updated 2 minutes ago", overline: "Getting started", "overline-mono": "GETTING STARTED" })[role] ?? "Email address",
    },
    { title: "Code", note: "Code blocks and code inside text, in the mono face.", roles: ["code"], sample: () => "npx @yolkui/cli add button" },
  ]
  const listed = roleGroups.flatMap((group) => group.roles)
  const others = type.map((t) => t.role).filter((role) => !listed.includes(role))
  if (others.length) roleGroups.push({ title: "Other", note: "Roles not in a group yet.", roles: others, sample: () => BRAND })

  const stepOf = (value: string | undefined, prefix: string) => value?.match(new RegExp(`^var\\(--${prefix}-([\\w-]+)\\)$`))?.[1]
  const roleTables = roleGroups.map((group) => {
    const heading = stack("heading", "row", 12, ["title", "note"], [`width: 100%`], [text("title", group.title, { size: 18 }), small("note", group.note, 900)])
    const rows = group.roles.map((role) => {
      const t = type.find((entry) => entry.role === role)!
      const size = stepOf(inline[`--text-${role}`], "text")
      const weight = inline[`--text-${role}--font-weight`] ?? "var(--font-weight-normal)"
      const tracking = inline[`--text-${role}--letter-spacing`]
      const isMono = /mono|code/.test(role)
      return {
        name: `role-${role}`,
        cells: [
          mono("utility", `text-${role}`),
          small("size", `${size ? `${size} · ` : ""}${round(t.size, 2)} / ${round(t.size * t.height, 2)}px`),
          small("weight", `${stepOf(weight, "font-weight")} · ${palette[weight.slice(4, -1)]}`),
          small("tracking", tracking ? (stepOf(tracking, "tracking") ?? tracking) : "normal"),
          `sample = text { contents: ${quote(group.sample(role))}, width: 100%, fill: colors.colors.foreground, font-family: ${isMono ? '"Paper Mono"' : '"Inter Variable"'}, font-size: roles.font-sizes.${role}, line-height: roles.line-heights.${role}, letter-spacing: roles.letter-spacings.${role}, font-style: roles.font-styles.${role} }`,
        ],
      }
    })
    return stack(camel(group.title.toLowerCase().replace(/ /g, "-")), "column", 12, ["heading", "table"], [`width: 100%`], [heading, table([["Utility", 220], ["Size · line height", 180], ["Weight", 160], ["Tracking", 120], ["Sample", 0]], rows, 56)])
  })
  const roleList = stack("groups", "column", 48, roleGroups.map((group) => camel(group.title.toLowerCase().replace(/ /g, "-"))), [`width: 100%`], roleTables)
  const roles = board(
    "textRoles",
    "Text roles",
    "The text styles components use. Each role points at a Tailwind size and carries its own line height, weight and tracking, so one utility sets all four. The roles are tokens in design/tokens/type.elyx.",
    WIDTH,
    [["Roles", roleList]],
    { left: WIDTH + BETWEEN },
  )

  foundationFiles["2-typography.elyx"] = [...header("scripts/elyx-foundations.ts", "app/globals.css and Tailwind's theme.css", RUN), "", scales, "", roles, ""].join("\n")
}

// Spacing and radius: Tailwind's spacing steps, then the radius steps as multiples of
// --radius and the components that use each.

{
  const WIDTH = 1440
  const unit = px(palette["--spacing"], palette)
  // The steps the Paper board lists, and what each one does in YolkUI.
  const spacing: [number, string][] = [
    [0.5, "Toast title to description; Avatar badge offset"],
    [1, "Button gap at xs; popup padding"],
    [1.5, "Button gap at sm; Badge padding at sm"],
    [2, "Button gap; Button icon side at xs; Badge padding; menu row padding"],
    [2.5, "Button gap at lg; Button padding at xs; Button icon side at sm"],
    [3, "Button icon side"],
    [3.5, "Button padding at sm"],
    [4, "Button padding; Button icon side at lg; Dialog gap"],
    [4.5, "Badge height at sm"],
    [5, "Badge count; Switch height; in-field icon button"],
    [6, "Button padding at lg; Dialog padding; Avatar sm"],
    [7, "Control height at xs: Button, Input, Select"],
    [8, "Control height at sm; Avatar"],
    [9, "Control height"],
    [10, "Control height at lg; Avatar lg"],
    [12, "Avatar xl"],
    [14, ""],
    [16, "Avatar 2xl"],
    [18, ""],
    [20, "Textarea minimum height"],
    [24, ""],
  ]
  const spacingTable = table(
    [["Step", 150], ["Token", 200], ["Value", 200], ["Size", 160], ["Where YolkUI uses it", 0]],
    spacing.map(([step, use]) => ({
      name: `spacing-${String(step).replace(".", "-")}`,
      cells: [
        cell("step", String(step), "step"),
        chip("token", step === 1 ? "--spacing" : `--spacing × ${step}`),
        cell("value", `${round((step * unit) / 16, 4)}rem · ${round(step * unit, 2)}px`, "value"),
        `bar = frame { width: ${step * unit}px, height: 8px, corner-radius: radii.radius.radius-xs, fill: colors.colors.foreground }`,
        cell("used", use, "note", "fill"),
      ],
    })),
    40,
  )
  const spacingBoard = board(
    "spacing",
    "Spacing",
    `Tailwind's spacing scale: one base of ${round(unit, 2)}px, and every padding, gap, width and height is a multiple of it. p-4 is ${4 * unit}px, h-9 is ${9 * unit}px. The board lists ${spacing.length} steps. Code is not limited to these steps: Badge also uses 5 and 7px.`,
    WIDTH,
    [[`Scale|${spacing.length} steps · 1 step = ${round(unit, 2)}px`, spacingTable]],
  )

  const base = px(light["--radius"], light)
  const steps = Object.keys(inline)
    .filter((token) => /^--radius-/.test(token))
    .map((token) => {
      const step = token.slice(9)
      const times = inline[token] === "var(--radius)" ? "1" : inline[token].match(/\*\s*([\d.]+)\)$/)?.[1]
      return { step, token, value: px(inline[token], light), times }
    })
  const shape = (radius: string) =>
    `shape = frame { width: 96px, height: 64px, fill: colors.colors.muted, corner-radius: ${radius}, border: {color: colors.colors.border, width: 1px, position: .inside} }`
  // What each step does in YolkUI, as the Paper board says it.
  const uses: Record<string, string> = {
    xs: "Links inside an Alert",
    sm: "Popup rows; Checkbox",
    md: "Badge; Tooltip; Button at xs; square Avatar sm",
    lg: "Button, Input, Select, Textarea, popups; square Avatar",
    xl: "Card; Toast; Toolbar; square Avatar lg and xl",
    "2xl": "Dialog; Alert Dialog; square Avatar 2xl",
    full: "pill Button and Input; Avatar; Switch; Radio; Badge count",
  }
  const radiusTable = table(
    [["Step", 150], ["Token", 200], ["Multiple of --radius · px", 200], ["Shape", 160], ["Where YolkUI uses it", 0]],
    [
      ...steps.map(({ step, token, value, times }) => ({
        name: `radius-${step}`,
        cells: [
          cell("step", step, "step"),
          chip("token", token),
          cell("value", `× ${times} · ${round(value, 2)}px`, "value"),
          shape(`radii.radius.${token.slice(2)}`),
          cell("used", uses[step] ?? "", "note", "fill"),
        ],
      })),
      {
        name: "radius-full",
        cells: [cell("step", "full", "step"), chip("token", "rounded-full"), cell("value", "always round", "value"), shape("999px"), cell("used", uses.full, "note", "fill")],
      },
    ],
    80,
  )
  const radiusBoard = board(
    "radius",
    "Radius",
    `Tailwind's radius scale, written as multiples of one value, --radius. Change it and every corner in YolkUI follows in proportion. The px values below assume the ${round(base, 2)}px default. Controls round at ${round(base, 2)}, popup rows at ${round(base / 2, 2)}, Badge at ${round(base * 0.75, 2)}.`,
    WIDTH,
    [[`Scale|${steps.length + 1} steps · --radius = ${round(base, 2)}px`, radiusTable]],
    { left: WIDTH + BETWEEN },
  )
  foundationFiles["3-spacing-radius.elyx"] = [
    ...header("scripts/elyx-foundations.ts", "app/globals.css and Tailwind's theme.css", RUN, [`import "design/tokens/radius.elyx" as radii`]),
    "",
    spacingBoard,
    "",
    radiusBoard,
    "",
  ].join("\n")
}

// Shadows: elevation under what floats, and the soft surface's lift, edge and ring,
// light beside dark, as the Paper board has them.

{
  const WIDTH = 1440
  const colorToken = new Set(colorNames)
  type Row = { token: string; group: "Elevation" | "Soft surfaces"; fill: string; parts: string[]; ring?: boolean; used: string }
  // What uses each shadow, as the Paper board words it.
  const rows: Row[] = [
    { token: "--popover-shadow", group: "Elevation", fill: "popover", parts: ["Shadow", "Anchor"], ring: true, used: "Dropdown Menu, Context Menu, Select, Combobox, Popover, Navigation Menu, Toast" },
    { token: "--dialog-shadow", group: "Elevation", fill: "popover", parts: ["Shadow", "Anchor"], ring: true, used: "Dialog, Alert Dialog" },
    { token: "--shadow-soft", group: "Soft surfaces", fill: "soft", parts: ["Lift", "Edge", "Ring"], used: "Soft Button, Input, Textarea, Select, Combobox, Checkbox, Radio, Tabs, Segmented Control, Toolbar" },
    { token: "--shadow-soft-hover", group: "Soft surfaces", fill: "soft", parts: ["Lift", "Edge", "Ring"], used: "A field on hover: Input, Textarea, Select, Checkbox, Radio" },
    { token: "--shadow-soft-invalid", group: "Soft surfaces", fill: "soft", parts: ["Lift", "Edge", "Ring"], used: "An invalid field: Input, Textarea, Select, Combobox, Checkbox, Radio" },
    { token: "--shadow-soft-invalid-hover", group: "Soft surfaces", fill: "soft", parts: ["Lift", "Edge", "Ring"], used: "An invalid field on hover" },
    { token: "--shadow-accent-soft", group: "Soft surfaces", fill: "accent-primary", parts: ["Lift", "Edge", "Ring"], used: "Accent Button" },
    { token: "--shadow-brand-soft", group: "Soft surfaces", fill: "brand", parts: ["Lift", "Edge", "Ring"], used: "Brand Button" },
  ]

  type Layer = { inset: boolean; x: number; y: number; blur: number; spread: number; color: string }
  /** One layer of a CSS box-shadow, its lengths in px. */
  const parse = (css: string, theme: Record<string, string>): Layer => {
    const inset = /^inset\s/.test(css)
    const words = css.replace(/^inset\s+/, "").match(/--alpha\(var\([^)]*\)\s*\/\s*[\d.]+%\)|var\([^)]*\)|\S+/g)!
    const [x, y, blur = 0, spread = 0] = words.slice(0, -1).map((word) => px(word, theme))
    return { inset, x, y, blur, spread, color: words[words.length - 1] }
  }
  /** The layer as an Elyx shadow, its color a token where the CSS names one. */
  const elyxShadow = ({ inset, x, y, blur, spread, color }: Layer, theme: Record<string, string>) => {
    const ref = color.match(/^var\((--[\w-]+)\)$/)
    const paint = ref && colorToken.has(ref[1]) ? `colors.colors.${ref[1].slice(2)}` : elyxColor(resolve(color, theme)!)
    return `{${inset ? "inner-shadow" : "drop-shadow"}: {offset: [${x}px, ${y}px], blur-radius: ${blur}px, spread: ${spread}px, color: ${paint}}}`
  }
  /** The layer written short, as the Paper board writes it: 0 12px 28px -4px gray-900 / 12%, inset 0 -1px --soft-edge. */
  const written = ({ inset, x, y, blur, spread, color }: Layer) => {
    const len = (value: number) => (value === 0 ? "0" : `${round(value, 2)}px`)
    const paint = color.replace(/^--alpha\(var\(--color-([\w-]+)\)\s*\/\s*([\d.]+%)\)$/, "$1 / $2").replace(/^var\((--[\w-]+)\)$/, "$1")
    if (inset) return x === 0 && y === 0 && blur === 0 ? `inset ${len(spread)} ${paint}` : `inset ${len(x)} ${len(y)}${blur ? ` ${len(blur)}` : ""} ${paint}`
    return `${len(x)} ${len(y)} ${len(blur)}${spread ? ` ${len(spread)}` : ""} ${paint}`
  }

  const side = (isDark: boolean) => {
    const theme = isDark ? dark : light
    const valueOf = (token: string) => (theme[token] ?? inline[token]).replace(/\s+/g, " ")
    const COLUMNS: [string, number][] = [["Sample", 200], ["Token", 260], ["Value", 400], ["Used by", 0]]
    const tables = (["Elevation", "Soft surfaces"] as const).map((group, index) => {
      const rowsIn = rows
        .filter((row) => row.group === group)
        .map((row) => {
          const layers = splitArgs(valueOf(row.token)).map((css) => parse(css, theme))
          const shadows = [
            ...(row.ring ? ["{drop-shadow: {offset: [0px, 0px], blur-radius: 0px, spread: 1px, color: colors.colors.hairline}}"] : []),
            ...layers.map((layer) => elyxShadow(layer, theme)),
          ]
          const lines: [string, string][] = [...layers.map((layer, i): [string, string] => [row.parts[i] ?? "Shadow", written(layer)]), ...(row.ring ? [["Edge", "ring-1 --hairline"] as [string, string]] : [])]
          const elevation = row.group === "Elevation"
          const height = row.token === "--dialog-shadow" ? 80 : elevation ? 64 : 36
          const radius = row.token === "--dialog-shadow" ? "radius-2xl" : "radius-lg"
          return {
            name: row.token.slice(2),
            cells: [
              `sample = frame { width: 200px, height: ${height}px, fill: colors.colors.${row.fill}, corner-radius: radii.radius.${radius}, shadow: [${shadows.join(", ")}] }`,
              chip("token", row.token),
              stack(
                "value",
                "column",
                6,
                lines.map((_, i) => `line${i + 1}`),
                [],
                lines.map(([label, value], i) => stack(`line${i + 1}`, "row", 12, ["label", "value"], [], [cell("label", label, "note", 56), chip("value", value)])),
              ),
              cell("used", row.used, "value", "fill"),
            ],
          }
        })
      const title = text("title", group, { size: 20 })
      return stack(camel(group.toLowerCase().replace(/ /g, "-")), "column", 16, ["title", "table"], [`width: 100%`], [title, table(COLUMNS, rowsIn, 64, { pad: 24, head: index === 0 })])
    })
    const list = stack("groups", "column", 40, ["elevation", "softSurfaces"], [`width: 100%`], tables)
    return board(
      isDark ? "shadowsDark" : "shadows",
      isDark ? "Shadows, dark" : "Shadows",
      isDark
        ? "Each mode has its own values, so a dark page gets a denser shadow, and the soft surface's lit edge moves to the top."
        : "Two kinds. Elevation lifts what floats over the page: menus and popups take --popover-shadow, Dialog a deeper --dialog-shadow. The soft shadows give a control its edge and a faint lift. Each mode has its own values, so a dark page gets a denser shadow. Elyx has no shadow tokens, so each value uses color tokens directly.",
      WIDTH,
      [[`${isDark ? "Dark" : "Light"}|${rows.length} shadows · samples on --${rows[0].fill}`, list]],
      { left: isDark ? WIDTH + PAD : 0, dark: isDark },
    )
  }
  foundationFiles["4-shadows.elyx"] = [...header("scripts/elyx-foundations.ts", "app/globals.css", RUN, [`import "design/tokens/radius.elyx" as radii`]), "", side(false), "", side(true), ""].join("\n")
}

// Icons: every Lucide glyph a component draws, at each size with the line YolkUI gives it.

{
  const WIDTH = 1900
  const SIZES = [12, 14, 16, 20, 24, 32, 48]
  // What uses each glyph and at what size, as the Paper board words it. A glyph not
  // listed here shows the components that draw it.
  const usedOn: Record<string, string> = {
    "chevron-down": "Accordion, Select, Native Select, Combobox, Navigation Menu, Calendar",
    "chevron-up": "Select scroll, Calendar",
    "chevron-right": "Breadcrumb, Pagination, Calendar, submenus (14px)",
    "chevron-left": "Pagination, Calendar",
    ellipsis: "Breadcrumb, Pagination",
    check: "Select, Combobox, Dropdown Menu, Context Menu (14px), Checkbox (12px)",
    minus: "Checkbox, indeterminate (12px)",
    x: "Dialog, Alert, Toast, Input clear, Combobox clear, Combobox chip (12px)",
    plus: "Combobox (14px)",
    search: "Input, Combobox",
    eye: "Input",
    "eye-off": "Input",
    "circle-check": "Alert, Toast",
    "triangle-alert": "Alert, Toast",
    "circle-alert": "Alert, Toast, Field",
    info: "Alert, Toast",
    "loader-circle": "Button, Toast",
    user: "Avatar",
  }
  const lineAt = (size: number) => (size < 24 ? 1.5 : (2 * size) / 24)
  // Glyphs with more detail than 12px can hold: no component uses them that small.
  const detailed = new Set(["ellipsis", "eye", "eye-off", "circle-check", "triangle-alert", "circle-alert", "info", "user"])
  const friendly: Record<string, string> = {
    x: "Close",
    plus: "Add",
    eye: "Show password",
    "eye-off": "Hide password",
    "circle-check": "Success",
    "triangle-alert": "Warning",
    "circle-alert": "Error",
    info: "Info",
    "loader-circle": "Spinner",
    user: "Person",
  }

  // Lucide's icons, each as its set of shapes, to name the glyphs in the components.
  const iconsDir = "node_modules/lucide-react/dist/esm/icons"
  const canonical = (tag: string, attrs: [string, string][]) => [tag, ...attrs.sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`)].join(" ")
  const lucide = new Map<string, string>()
  for (const file of readdirSync(iconsDir)) {
    if (!file.endsWith(".mjs")) continue
    const match = readFileSync(`${iconsDir}/${file}`, "utf8").match(/const __iconData = (\{[\s\S]*?\n\});/)
    if (!match) continue
    const data = new Function(`return ${match[1]}`)() as { name: string; node: [string, Record<string, string>][] }
    const key = data.node.map(([tag, attrs]) => canonical(tag, Object.entries(attrs).filter(([k]) => k !== "key"))).sort().join("|")
    if (!lucide.has(key)) lucide.set(key, data.name)
  }
  const shapeTag = /<(path|circle|line|rect|polyline|polygon|ellipse)\b([^>]*?)\/>/g
  const users = new Map<string, Set<string>>()
  for (const { slug, source } of componentFiles) {
    for (const [block] of source.matchAll(/<svg\b[\s\S]*?<\/svg>/g)) {
      const groups = block.includes("<>") ? [...block.matchAll(/<>([\s\S]*?)<\/>/g)].map((m) => m[1]) : [block]
      for (const group of groups) {
        const shapes = [...group.matchAll(shapeTag)]
          .filter(([, , attrs]) => !attrs.includes("{"))
          .map(([, tag, attrs]) => canonical(tag, [...attrs.matchAll(/([a-zA-Z][\w-]*)="([^"]*)"/g)].map(([, k, v]) => [k, v] as [string, string])))
        const name = shapes.length ? lucide.get(shapes.sort().join("|")) : undefined
        if (name) users.set(name, (users.get(name) ?? new Set()).add(titleOf(slug)))
      }
    }
  }
  // Navigation first, then marks, then status, then the rest by name.
  const order = ["chevron-down", "chevron-up", "chevron-right", "chevron-left", "ellipsis", "check", "minus", "x", "plus", "search", "eye", "eye-off", "circle-check", "triangle-alert", "circle-alert", "info", "loader-circle", "user"]
  const rank = (name: string) => (order.includes(name) ? order.indexOf(name) : order.length)
  // The board's own list too: a glyph a component builds in code (Pagination's and
  // Calendar's chevrons) has no literal shape for the scan to find.
  const glyphs = [...new Set([...Object.keys(usedOn), ...users.keys()])].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
  const pascal = (name: string) => name.replace(/(^|-)(\w)/g, (_, __, letter: string) => letter.toUpperCase())
  const glyphCell = (name: string, size: number, faded: boolean) =>
    [
      `cell = frame {`,
      `  width: 64px, height: 64px, corner-radius: 8px, fill: ${faded ? "opacity(colors.colors.muted, 30%)" : "colors.colors.muted"},`,
      `  layout: {direction: .row, align-items: .center, justify-content: .center},`,
      `  children: [mark],`,
      ``,
      `  mark = frame : glyph.Glyph { ${faded ? "opacity: 0.3, " : ""}props: {name: ${quote(pascal(name))}, size: ${size}} }`,
      `}`,
    ].join("\n")
  const iconTable = table(
    [["Glyph", 200], ["Lucide name", 200], ...SIZES.map((size): [string, number] => [`${size}px · ${round(lineAt(size), 2)}`, 96]), ["Used by", 0]],
    glyphs.map((name) => ({
      name: `glyph-${name}`,
      cells: [
        cell("glyph", friendly[name] ?? (name[0].toUpperCase() + name.slice(1)).replace(/-/g, " "), "step"),
        chip("lucide", name),
        ...SIZES.map((size) => glyphCell(name, size, size === 12 && detailed.has(name))),
        cell("used", usedOn[name] ?? [...users.get(name)!].sort().join(", "), "note", "fill"),
      ],
    })),
    64,
    { pad: 24 },
  )
  const legend = stack("legend", "row", 12, ["sample", "note"], [`width: 100%`, `padding: [24px, 0px]`, `border: {color: colors.colors.border, width: 1px, sides: [.top]}`], [
    [
      `sample = frame {`,
      `  width: 32px, height: 32px, corner-radius: 6px, fill: opacity(colors.colors.muted, 30%),`,
      `  layout: {direction: .row, align-items: .center, justify-content: .center},`,
      `  children: [mark],`,
      ``,
      `  mark = frame : glyph.Glyph { opacity: 0.3, props: {name: "Eye", size: 12} }`,
      `}`,
    ].join("\n"),
    cell("note", "Faded: more detail than this size can hold. Use the next size up.", "note"),
  ])
  const allSizes = stack("allSizes", "column", 0, ["table", "legend"], [`width: 100%`], [iconTable, legend])
  foundationFiles["5-icons.elyx"] = [
    ...header("scripts/elyx-foundations.ts", "the glyphs in components/ui", RUN, [`import "elyx/glyph.tsx" as glyph`]),
    "",
    board(
      "icons",
      "Icons",
      "The glyphs inside YolkUI components, drawn from Lucide. Below 24px the line is 1.5px at every size; from 24px it grows with the icon, as Lucide's does. Faded cells show where a glyph has more detail than its size can hold.",
      WIDTH,
      [[`All sizes|${glyphs.length} glyphs · no component uses 32 or 48 yet`, allSizes]],
    ),
    "",
  ].join("\n")
}

// The guide boards: how to start, how the tokens fit together and what changed. Their words are
// written here by hand; each sample beside a topic is a component in elyx/guide.tsx.

export const GUIDE_DIR = "design/1-guide"
export const guideFiles: Record<string, string> = {}
{
  const WIDTH = 1440
  const GUIDE_RUN = "npm run elyx:foundations after a topic changes"
  const topic = ([title, body, sample]: [string, string, string]) =>
    stack(camel(title.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "")), "row", 48, ["words", "panel"], [TOP, `width: 100%`, `padding: [32px, 0px]`, `border: {color: colors.colors.border, width: 1px, sides: [.top]}`], [
      stack("words", "column", 8, ["name", "body"], [`width: 400px`], [text("name", title, { size: 16, style: "Medium", width: 400 }), text("body", body, { size: 14, color: "muted-foreground", width: 400, extra: "line-height: 1.5" })]),
      [
        `panel = frame {`,
        `  width: 100%, height: 200px, corner-radius: 12px, fill: colors.colors.muted,`,
        `  layout: {direction: .row, align-items: .center, justify-content: .center},`,
        `  children: [sample],`,
        ``,
        `  sample = frame : guide.${sample} {}`,
        `}`,
      ].join("\n"),
    ])
  const topics = (rows: [string, string, string][]) => stack("topics", "column", 0, rows.map(([title]) => camel(title.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, ""))), [`width: 100%`], rows.map(topic))
  const file = (name: string, title: string, lead: string, label: string, body: string) =>
    [...header("scripts/elyx-foundations.ts", "the guide topics", GUIDE_RUN, [`import "elyx/guide.tsx" as guide`]), "", board(name, title, lead, WIDTH, [[label, body]]), ""].join("\n")

  const started: [string, string, string][] = [
    ["About", "Each YolkUI component is a file you copy into your project and own. The code is the source of truth: a change starts there, then the boards follow.", "AboutSample"],
    ["Get the code", "Run init once, then add a component by name. The CLI copies its file into components/ui and installs what it needs. init --elyx sets up Elyx in your own project, so it draws your copies.", "CodeSample"],
    ["Using components", "Place a component from the Components window and set its props, such as variant, size and shape. Elyx reads them from the component's types. Don't draw over a component. If you need a look that no prop gives, ask for it on GitHub.", "PropsSample"],
    ["Reading a board", "Every component board runs in the same order: Parts, Variants, Sizes, Layout, Content, States, In context, On a phone. Each section holds an example from the component's docs page, drawn from its code.", "BoardSample"],
    ["Tokens", "Use a token for every color, size, radius and shadow, never a raw value. A semantic token such as --primary points to a Tailwind primitive such as --color-gray-900, so a theme changes in one place.", "TokenSample"],
    ["Light and dark", "Every component board has a light and a dark frame, side by side. A token keeps one name in both. @with-context(appearance=dark) above a frame draws it with the dark values, as dark mode does in code.", "ThemesSample"],
    ["Accessibility", "Every color pair passes WCAG AA in both modes. Focus shows as a 2px outline at once. A disabled control stays focusable, so a Tooltip can say why. Color is never the only signal, and every layout works right to left.", "AccessibilitySample"],
    ["Fonts and icons", "Inter sets the text. Paper Mono sets code and token names, nothing else. The icons are Lucide's, with a 1.5px line at every size below 24px.", "FontsSample"],
    ["Feedback and license", "If a board and the code disagree, the code wins. Open an issue on GitHub or write to @Sinote on X. YolkUI is free under the MIT license.", "FeedbackSample"],
  ]
  guideFiles["1-getting-started.elyx"] = file(
    "gettingStarted",
    "Getting started",
    "YolkUI is a set of accessible React components on Base UI and Tailwind CSS v4. Elyx draws the real components from components/ui, so every board shows the code as it is. This page covers what you need before you start: how to get the code, how to read a board, the tokens, the two themes, the fonts and the icons.",
    `Guide|${started.length} topics`,
    topics(started),
  )

  const map: [string, string, string][] = [
    ["Three layers", "A Tailwind primitive holds the color. A semantic token names its job and points to the primitive. Tailwind turns the semantic token into a utility class, and the components use only those classes.", "LayersSample"],
    ["Names in Elyx and in code", "In code a token has one name, and dark mode gives it a second value. Elyx does the same: design/tokens/colors.elyx holds the light values and colors-dark.elyx the dark ones, under the same names. A board reads --primary as colors.colors.primary.", "NamesSample"],
    ["Suffixes", "A fill comes as a family. The base name is the fill at rest. -foreground is the text on it, -hover and -active are the pointer states, -subtle is the quiet version for badges and alerts, and -separator splits two buttons in a group.", "SuffixesSample"],
    ["Where each group lives", "Every group has a board in design/2-foundations with its values. Start there when you need a number or a color.", "GroupsSample"],
    ["Changing a theme", "A project changes the semantic tokens, never the components. --radius sets every corner at once, and each color token takes one line for light and one for dark. The names match shadcn/ui, so a theme from there pastes in.", "ThemeCodeSample"],
  ]
  guideFiles["2-tokens.elyx"] = file(
    "tokens",
    "Tokens",
    "How the tokens fit together: where a value comes from, how a name reads, and where each group lives. The values themselves sit on the foundation boards. This page is the map, so you know which token to reach for.",
    `Map|${map.length} topics`,
    topics(map),
  )

  const releases: [string, [string, string][]][] = [
    ["2026-12-31", [
      ["Charts.", "Boards for Area Chart, Bar Chart, Bar List, Donut Chart, Line Chart, Radar Chart, Scatter Chart and Sparkline."],
      ["Fixes.", "The Chart board opens again, a slide fills its Carousel, and a table's checkboxes stand beside the text."],
    ]],
    ["2026-12-20", [
      ["Foundations.", "Colors, Typography, Spacing and radius, Shadows and Icons, each with its values and where YolkUI uses them."],
      ["Guide.", "Getting started, Tokens and this page."],
      ["Sidebar.", "A new board, and its panel-left glyph on the Icons board."],
    ]],
    ["2026-12-19", [["Components.", "A board for every component, each drawn from its docs examples in light and dark."]]],
    ["2026-12-18", [["Fixes.", "Calendar's arrows sit at each side of the month, a Button Group keeps its end edge, and links and headings look as they do in a browser."]]],
    ["2026-12-17", [["First boards.", "The tokens, a board per component and one board with every component on it."]]],
  ]
  const entries = releases.map(([date, items]) =>
    stack(`release${date.replace(/-/g, "")}`, "row", 48, ["date", "items"], [TOP, `width: 100%`, `padding: [32px, 0px]`, `border: {color: colors.colors.border, width: 1px, sides: [.top]}`], [
      text("date", date, { size: 16, style: "Medium", width: 200 }),
      stack("items", "column", 12, items.map((_, i) => `item${i + 1}`), [`width: 720px`], items.map(([name, words], i) =>
        stack(`item${i + 1}`, "column", 2, ["name", "words"], [`width: 720px`], [text("name", name, { size: 14, style: "Medium", width: 720 }), text("words", words, { size: 14, color: "muted-foreground", width: 720, extra: "line-height: 1.5" })]),
      )),
    ]),
  )
  guideFiles["3-changelog.elyx"] = [
    ...header("scripts/elyx-foundations.ts", "the guide topics", GUIDE_RUN),
    "",
    board(
      "changelog",
      "Changelog",
      "What changed in these boards, newest first. A change to a component starts in the code, and the boards follow it.",
      WIDTH,
      [[`Releases|${releases.length} entries`, stack("releases", "column", 0, releases.map(([date]) => `release${date.replace(/-/g, "")}`), [`width: 100%`], entries)]],
    ),
    "",
  ].join("\n")
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  for (const file of readdirSync(FOUNDATIONS_DIR).filter((name) => !foundationFiles[name])) rmSync(`${FOUNDATIONS_DIR}/${file}`)
  for (const [file, content] of Object.entries(foundationFiles)) writeFileSync(`${FOUNDATIONS_DIR}/${file}`, content)
  console.log(`${FOUNDATIONS_DIR}: ${Object.keys(foundationFiles).join(", ")}`)
  mkdirSync(GUIDE_DIR, { recursive: true })
  for (const file of readdirSync(GUIDE_DIR).filter((name) => !guideFiles[name])) rmSync(`${GUIDE_DIR}/${file}`)
  for (const [file, content] of Object.entries(guideFiles)) writeFileSync(`${GUIDE_DIR}/${file}`, content)
  console.log(`${GUIDE_DIR}: ${Object.keys(guideFiles).join(", ")}`)
}
