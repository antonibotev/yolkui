/**
 * The page a component board sits on: a header card with the component's name, links
 * and install command, then a light and a dark panel side by side, each with the
 * same tables. A board gives the tables; everything around them is here.
 */
import { camel, header, quote } from "./elyx-shared"

const PAGE = 48
const PANEL = 1466
const PANEL_PAD = 65
const HEADER = 640
const INNER = PANEL - 2 * PANEL_PAD
const PAGE_WIDTH = 2 * PANEL + 3 * PAGE
const HEADER_INNER = PAGE_WIDTH - 2 * PAGE - 2 * 64

type TextOptions = {
  size: string
  color?: "foreground" | "muted-foreground"
  width?: number
  weight?: "Regular" | "Medium"
  mono?: boolean
  underline?: boolean
}

export const text = (name: string, contents: string, { size, color = "foreground", width, weight = "Regular", mono, underline }: TextOptions) =>
  `${name} = text { contents: ${quote(contents)}, ${width ? `width: ${width}px, ` : ""}fill: colors.colors.${color}, font-family: "${mono ? "Paper Mono" : "Inter Variable"}", font-size: roles.font-sizes.${size}, line-height: roles.line-heights.${size}, letter-spacing: ${size === "display" ? "roles.letter-spacings.display" : "0%"}, font-style: "${weight}"${underline ? ", underline: .single" : ""} }`

const indent = (block: string, by = 2) => block.replace(/^(?=.)/gm, " ".repeat(by))

const frame = (name: string, properties: string[], children: [string, string][]) =>
  [
    `${name} = frame {`,
    ...properties.map((property) => `  ${property},`),
    `  children: [${children.map(([child]) => child).join(", ")}],`,
    ``,
    ...children.map(([, block]) => indent(block)),
    `}`,
  ].join("\n")

/** A cell: a component with its props and state, words, or nothing. */
export type Cell = { component: string; props?: Record<string, string | boolean>; state?: "hover" | "active" | "focus" } | { note: string } | null
export type Table = {
  title: string
  /** The space between columns. */
  gap: number
  columns: { title: string; width: number }[]
  rows: { name: string; cells: Cell[] }[]
}

const value = (prop: string | boolean) => (typeof prop === "boolean" ? `.${prop}` : quote(prop))

function cellLayer(name: string, cell: Cell, width: number) {
  if (cell && "note" in cell) return text(name, cell.note, { size: "body-sm", color: "muted-foreground", width })
  if (!cell) return text(name, "—", { size: "caption", color: "muted-foreground", width })
  const props = Object.entries(cell.props ?? {}).map(([key, prop]) => `${key}: ${value(prop)}`)
  return frame(name, [`width: ${width}px`, `layout: {direction: .row}`], [
    ["sample", `sample = frame : ${cell.component} { props: {${props.join(", ")}}${cell.state ? `, pseudo-states: [.${cell.state}]` : ""} }`],
  ])
}

function tableLayer(table: Table) {
  const row = `layout: {direction: .row, item-gap: ${table.gap}px, align-items: .center}`
  const line = (side: "top" | "bottom") => `border: {color: colors.colors.border, width: 1px, sides: [.${side}]}`
  const columns = frame(
    "columns",
    [`width: ${INNER}px`, `padding: [0px, 0px, 17px, 0px]`, line("bottom"), row],
    table.columns.map((column, i) => [`column${i + 1}`, frame(`column${i + 1}`, [`width: ${column.width}px`, `layout: {direction: .row}`], [["label", text("label", column.title, { size: "label", color: "muted-foreground" })]])]),
  )
  const rows = table.rows.map(({ name, cells }, i): [string, string] => {
    const layer = `${camel(name)}Row`
    const chip = frame("name", [`width: ${table.columns[0].width}px`, `layout: {direction: .row}`], [
      [
        "chip",
        frame(
          "chip",
          [`padding: [2px, 6px]`, `corner-radius: 4px`, `fill: colors.colors.muted`, `border: {color: colors.colors.hairline, width: 1px}`, `layout: {direction: .row}`],
          [["label", text("label", name, { size: "code", mono: true, weight: "Medium" })]],
        ),
      ],
    ])
    return [
      layer,
      frame(
        layer,
        [`width: ${INNER}px`, `padding: [${i ? 25 : 24}px, 0px, 24px, 0px]`, ...(i ? [line("top")] : []), row],
        [["name", chip], ...cells.map((cell, c): [string, string] => [`cell${c + 1}`, cellLayer(`cell${c + 1}`, cell, table.columns[c + 1].width)])],
      ),
    ]
  })
  return frame("table", [`width: ${INNER}px`, `layout: {direction: .column}`], [["columns", columns], ...rows])
}

function panelContent(name: string, facts: string, tables: Table[]): [string, string][] {
  const half = INNER / 2
  return [
    [
      "heading",
      frame("heading", [`width: ${INNER}px`, `layout: {direction: .row, align-items: .center}`], [
        ["mode", text("mode", name, { size: "h2", width: half })],
        ["facts", text("facts", facts, { size: "body-sm", color: "muted-foreground", width: half }).replace(/ }$/, ", align: .right }")],
      ]),
    ],
    ...tables.map((table, i): [string, string] => {
      const layer = `${camel(table.title.toLowerCase().replace(/\W+/g, "-"))}Section`
      return [
        layer,
        frame(layer, [`width: ${INNER}px`, `padding: [${i ? 32 : 0}px, 0px, 0px, 0px]`, `layout: {direction: .column, item-gap: 24px}`], [
          ["title", text("title", table.title, { size: "h4", width: INNER })],
          ["table", tableLayer(table)],
        ]),
      ]
    }),
  ]
}

const panelStyle = [
  `width: ${PANEL}px`,
  `fill: colors.colors.card`,
  `border: {color: colors.colors.border, width: 1px}`,
  `corner-radius: 24px`,
  `padding: [${PANEL_PAD}px, ${PANEL_PAD}px]`,
  `layout: {direction: .column, item-gap: 32px}`,
]

const link = (name: string, icon: string, address: string) =>
  frame(name, [`layout: {direction: .row, item-gap: 10px, align-items: .center}`], [
    ["mark", `mark = frame : marks.${icon} { width: 24px, height: 24px }`],
    ["address", text("address", address, { size: "body", underline: true })],
    ["arrow", `arrow = frame : glyphs.Glyph { props: {name: "ArrowRight", size: 16} }`],
  ])

export function boardPage(page: {
  from: string
  slug: string
  title: string
  /** The first paragraph says what it is, the second how it behaves. */
  about: [string, string]
  facts: string
  updated: string
  imports: string[]
  tables: Table[]
}) {
  const spread = `layout: {direction: .row, justify-content: .space-between, align-items: .center}`
  const top = frame("top", [`width: ${HEADER_INNER}px`, spread], [
    [
      "site",
      frame("site", [`layout: {direction: .row, item-gap: 12px, align-items: .center}`], [
        ["yolk", `yolk = frame : marks.YolkMark { width: 32px, height: 32px }`],
        ["address", text("address", "yolkui.com", { size: "body", color: "muted-foreground" })],
      ]),
    ],
    [
      "author",
      frame("author", [`layout: {direction: .row, item-gap: 12px, align-items: .center}`], [
        ["photo", `photo = frame { width: 32px, height: 32px, corner-radius: 16px, fill: {image: {ref: authorPhoto}} }`],
        [
          "names",
          frame("names", [`layout: {direction: .row, item-gap: 8px, align-items: .center}`], [
            ["name", text("name", "Antoni Botev", { size: "body-sm", weight: "Medium", underline: true })],
            ["dot", text("dot", "·", { size: "body-sm", color: "muted-foreground" })],
            ["handle", text("handle", "@Sinote", { size: "body-sm", color: "muted-foreground", underline: true })],
          ]),
        ],
      ]),
    ],
  ])
  const main = frame("main", [`width: ${HEADER_INNER}px`, `layout: {direction: .row, justify-content: .space-between, align-items: .end}`], [
    [
      "intro",
      frame("intro", [`width: 640px`, `layout: {direction: .column, item-gap: 20px}`], [
        ["title", text("title", page.title, { size: "display", width: 640 })],
        ["about", text("about", page.about.join("\n\n"), { size: "body-lg", color: "muted-foreground", width: 640 })],
      ]),
    ],
    [
      "links",
      frame("links", [`layout: {direction: .column, item-gap: 16px}`], [
        ["docs", link("docs", "BookMark", `yolkui.com/docs/components/${page.slug}`)],
        ["github", link("github", "GitHubMark", `github.com/antonibotev/yolkui/blob/main/components/ui/${page.slug}.tsx`)],
      ]),
    ],
  ])
  const meta = frame(
    "meta",
    [`width: ${HEADER_INNER}px`, `padding: [25px, 0px, 0px, 0px]`, `border: {color: colors.colors.border, width: 1px, sides: [.top]}`, spread],
    [
      [
        "install",
        frame("install", [`padding: [6px, 12px]`, `corner-radius: 8px`, `fill: colors.colors.muted`, `layout: {direction: .row, item-gap: 8px, align-items: .center}`], [
          ["prompt", text("prompt", "$", { size: "code", color: "muted-foreground", mono: true })],
          ["command", text("command", `npx @yolkui/cli add ${page.slug}`, { size: "code", mono: true })],
        ]),
      ],
      ["updated", text("updated", `Updated ${page.updated}`, { size: "body", color: "muted-foreground" })],
    ],
  )
  const headerCard = frame(
    "headerCard",
    [
      `width: ${PAGE_WIDTH - 2 * PAGE}px`,
      `height: ${HEADER}px`,
      `fill: colors.colors.card`,
      `corner-radius: 24px`,
      `padding: [56px, 64px, 40px, 64px]`,
      `layout: {direction: .column, justify-content: .space-between}`,
    ],
    [
      ["top", top],
      ["words", frame("words", [`width: ${HEADER_INNER}px`, `layout: {direction: .column, item-gap: 56px}`], [["main", main], ["meta", meta]])],
    ],
  )
  // Elyx takes a mode per top-level frame, so the dark panel lies over the page and
  // the light one beside it gives the page its height.
  return [
    ...header("scripts/elyx-boards.ts", page.from, "npm run elyx:boards after a change", [
      `import "elyx/glyph.tsx" as glyphs`,
      `import "elyx/marks.tsx" as marks`,
      `import "elyx/author.png" as authorPhoto`,
      ...page.imports,
    ]),
    ``,
    frame(
      "light",
      [`left: 0px`, `top: 0px`, `width: ${PAGE_WIDTH}px`, `fill: colors.colors.muted`, `padding: [${PAGE}px, ${PAGE}px]`, `layout: {direction: .column, item-gap: ${PAGE}px}`],
      [["headerCard", headerCard], ["lightPanel", frame("lightPanel", panelStyle, panelContent("Light", page.facts, page.tables))]],
    ),
    ``,
    `@with-context(appearance=dark)`,
    frame("dark", [`left: ${PANEL + 2 * PAGE}px`, `top: ${HEADER + 2 * PAGE}px`, ...panelStyle], panelContent("Dark", page.facts, page.tables)),
    ``,
  ].join("\n")
}
