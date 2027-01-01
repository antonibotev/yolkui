/**
 * Writes YolkUI's Elyx boards from the docs pages:
 *
 *   design/3-components/0-all-components.elyx  every component's demo on one board,
 *                                              first in the folder
 *   design/3-components/<name>.elyx            one board per component, light on the left
 *                                              and dark on the right: the demo, then the
 *                                              page's examples sorted into Parts, Variants,
 *                                              Sizes, Layout, Content, States, In context,
 *                                              On a phone
 *
 * The examples are the real components, so a board changes with the code and only
 * needs writing again when a page gains, loses or reorders an example.
 *
 *   npm run elyx:boards
 *
 * tests/elyx.test.ts fails while a board is stale.
 */
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { pathToFileURL } from "node:url"
import { componentContent } from "@/lib/docs-content"
import { docsGroups } from "@/lib/docs-nav"
import { camel, header, roleText } from "./elyx-shared"
import { badgeBoard } from "./elyx-tables/badge"
import { buttonBoard } from "./elyx-tables/button"
import { buttonGroupBoard } from "./elyx-tables/button-group"
import { checkboxBoard } from "./elyx-tables/checkbox"
import { fieldBoard } from "./elyx-tables/field"
import { inputBoard } from "./elyx-tables/input"
import { inputGroupBoard } from "./elyx-tables/input-group"
import { labelBoard } from "./elyx-tables/label"
import { nativeSelectBoard } from "./elyx-tables/native-select"
import { radioGroupBoard } from "./elyx-tables/radio-group"
import { segmentedControlBoard } from "./elyx-tables/segmented-control"
import { sliderBoard } from "./elyx-tables/slider"
import { switchBoard } from "./elyx-tables/switch"
import { textareaBoard } from "./elyx-tables/textarea"
import { toggleBoard } from "./elyx-tables/toggle"
import { toggleGroupBoard } from "./elyx-tables/toggle-group"

export const BOARDS_DIR = "design/3-components"
export const COVER_FILE = `${BOARDS_DIR}/0-all-components.elyx`
const WIDTH = 960
const PAD = 80
const INNER = WIDTH - 2 * PAD

/** Markdown in the docs text, as plain words: links keep their text, code its name. */
const plain = (text: string) =>
  text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")

/** The first sentence, so a board reads at a glance; the docs page has the rest. */
const firstSentence = (text: string) => {
  const words = plain(text)
  const end = words.search(/[.;:](\s|$)/)
  return (end > 0 ? words.slice(0, end) : words).trim() + "."
}

/** The name Elyx gives a default export: its function's name. */
function exportName(example: string) {
  const source = readFileSync(`components/examples/${example}.tsx`, "utf8")
  const match = source.match(/export default function (\w+)/)
  if (!match) throw new Error(`components/examples/${example}.tsx has no named default export`)
  return match[1]
}

// The order of the sections on the Paper boards, and which docs sections go in each.
const GROUPS = ["Parts", "Variants", "Sizes", "Layout", "Content", "States", "In context", "On a phone"] as const
type Group = (typeof GROUPS)[number]
const byId: Record<Exclude<Group, "In context">, string[]> = {
  Parts: ["parts", "basic"],
  Variants: ["variant", "variants", "tones", "outline", "soft", "subtle", "subtle-actions", "pill", "borders", "color", "types", "fade", "bar-only", "line"],
  Sizes: ["size", "sizes", "small", "compact", "narrow"],
  Layout: [
    "align", "horizontal", "vertical", "orientation", "layout", "grid", "full-width", "side", "sides", "position", "below", "end",
    "joined", "inline", "rows", "header", "footer", "divider", "separator", "image", "image-last", "square", "portrait", "scroll",
    "scrollable", "overflow", "nested", "group", "groups", "panel", "list", "in-a-list", "detached-triggers", "outside-scroll", "alone",
  ],
  Content: [
    "icon", "icons", "avatar", "avatar-group", "badge", "text", "descriptions", "content", "link", "links", "action", "actions",
    "addons", "button", "checkbox", "checkboxes", "radio", "menu", "ellipsis", "truncate", "long", "many", "marks", "mark-labels",
    "placeholder-and-groups", "objects", "multiple", "single", "range", "presets", "time", "today", "week-numbers", "outside-days",
    "format", "locale", "file", "file-tree", "close", "no-close-button", "notification", "photo", "fallback", "status", "summary",
    "background", "progress", "step", "snap-points", "min-max", "alphanumeric", "four-digits", "date-of-birth", "sort", "selection",
  ],
  States: ["states", "disabled", "invalid", "loading", "loaded", "read-only", "indeterminate", "checked", "unavailable", "updating", "item-state", "focus", "validation", "auto-highlight"],
  "On a phone": ["phones"],
}
const groupOf = (id: string): Group => (Object.keys(byId) as (keyof typeof byId)[]).find((group) => byId[group].includes(id)) ?? "In context"

type Section = { id: string; title: string; text?: string; example: string }

const HEADER = (from: string) => header("scripts/elyx-boards.ts", from, "npm run elyx:boards after the examples change")

const textLayer = (name: string, contents: string, role: string, color: "foreground" | "muted-foreground", width = INNER) =>
  roleText(name, contents, role, color, width)

function board(title: string, lead: string, demo: string, sections: Section[]) {
  const examples = [...new Set([demo, ...sections.map((section) => section.example)])]
  const groups = GROUPS.map((group) => ({ group, sections: sections.filter((section) => groupOf(section.id) === group) })).filter(
    (entry) => entry.sections.length,
  )
  const groupLayer = (group: Group) => `${camel(group.toLowerCase().replace(/ /g, "-"))}Group`

  const sectionFrame = (section: Section, group: Group, indent: string) => {
    // A section named like its group ("Variants" under VARIANTS) needs no heading of its own.
    const titled = section.title.toLowerCase() !== group.toLowerCase()
    const children = [...(titled ? ["heading"] : []), ...(section.text ? ["note"] : []), "example"]
    return [
      `${indent}${camel(section.id)}Section = frame {`,
      `${indent}  width: ${INNER}px,`,
      `${indent}  layout: {direction: .column, item-gap: 12px},`,
      `${indent}  children: [${children.join(", ")}],`,
      ``,
      ...(titled ? [`${indent}  ${textLayer("heading", section.title, "h6", "foreground")}`] : []),
      ...(section.text ? [`${indent}  ${textLayer("note", firstSentence(section.text), "body-sm", "muted-foreground")}`] : []),
      `${indent}  example = frame : ${camel(section.example)}.${exportName(section.example)} { width: 100% }`,
      `${indent}}`,
    ].join("\n")
  }

  const groupFrame = ({ group, sections: inGroup }: { group: Group; sections: Section[] }) =>
    [
      `  ${groupLayer(group)} = frame {`,
      `    width: ${INNER}px,`,
      `    layout: {direction: .column, item-gap: 40px},`,
      `    children: [label, ${inGroup.map((section) => `${camel(section.id)}Section`).join(", ")}],`,
      ``,
      `    ${textLayer("label", group.toUpperCase(), "overline", "muted-foreground")}`,
      inGroup.map((section) => sectionFrame(section, group, "    ")).join("\n\n"),
      `  }`,
    ].join("\n")

  const side = (name: string, left: number, dark: boolean) =>
    [
      ...(dark ? ["@with-context(appearance=dark)"] : []),
      `${name} = frame {`,
      `  left: ${left}px,`,
      `  top: 0px,`,
      `  width: ${WIDTH}px,`,
      `  fill: colors.colors.background,`,
      `  padding: [${PAD}px, ${PAD}px],`,
      `  layout: {direction: .column, item-gap: 80px},`,
      `  children: [${["intro", ...groups.map((entry) => groupLayer(entry.group))].join(", ")}],`,
      ``,
      `  intro = frame {`,
      `    width: ${INNER}px,`,
      `    layout: {direction: .column, item-gap: 12px},`,
      `    children: [title, lead, demo],`,
      ``,
      `    ${textLayer("title", title, "h3", "foreground")}`,
      `    ${textLayer("lead", lead, "body-sm", "muted-foreground")}`,
      `    demo = frame : ${camel(demo)}.${exportName(demo)} { width: 100% }`,
      `  }`,
      ``,
      groups.map(groupFrame).join("\n\n"),
      `}`,
    ].join("\n")

  return [
    ...HEADER(`the ${title} docs page`),
    ...examples.map((example) => `import "components/examples/${example}.tsx" as ${camel(example)}`),
    ``,
    side("light", 0, false),
    ``,
    side("dark", WIDTH + PAD, true),
    ``,
  ].join("\n")
}

/** Every component's demo, three to a row, each under its name. */
function cover(entries: { slug: string; title: string; demo: string }[]) {
  // Wide enough for the widest demos, the charts, which take the width their classes name.
  const CELL = 576
  const cell = ({ slug, title, demo }: (typeof entries)[number]) =>
    [
      `  ${camel(slug)}Cell = frame {`,
      `    width: ${CELL}px,`,
      `    layout: {direction: .column, item-gap: 16px},`,
      `    children: [name, demo],`,
      ``,
      `    ${textLayer("name", title, "h6", "foreground", CELL)}`,
      `    demo = frame : ${camel(demo)}.${exportName(demo)} { width: 100% }`,
      `  }`,
    ].join("\n")
  const columns = 3
  const width = columns * CELL + (columns - 1) * 64 + 2 * PAD
  return [
    ...HEADER("the docs pages"),
    ...[...new Set(entries.map((entry) => entry.demo))].map((demo) => `import "components/examples/${demo}.tsx" as ${camel(demo)}`),
    ``,
    `allComponents = frame {`,
    `  left: 0px,`,
    `  top: 0px,`,
    `  width: ${width}px,`,
    `  fill: colors.colors.background,`,
    `  padding: [${PAD}px, ${PAD}px],`,
    `  layout: {direction: .column, item-gap: 64px},`,
    `  children: [intro, grid],`,
    ``,
    `  intro = frame {`,
    `    width: ${width - 2 * PAD}px,`,
    `    layout: {direction: .column, item-gap: 12px},`,
    `    children: [title, lead],`,
    ``,
    `    ${textLayer("title", "YolkUI", "h1", "foreground", width - 2 * PAD)}`,
    `    ${textLayer("lead", "Every component, drawn from the code. Each has a board of its own in this folder, light beside dark.", "body", "muted-foreground", width - 2 * PAD)}`,
    `  }`,
    ``,
    `  grid = frame {`,
    `    width: ${width - 2 * PAD}px,`,
    `    layout: {grid: {columns: [${Array(columns).fill("1fr").join(", ")}], column-gap: 64px, row-gap: 64px}},`,
    `    children: [${entries.map((entry) => `${camel(entry.slug)}Cell`).join(", ")}],`,
    ``,
    entries.map(cell).join("\n\n"),
    `  }`,
    `}`,
    ``,
  ].join("\n")
}

// Components not on the site yet get their boards when they ship: delete a name
// here then and run npm run elyx:boards.
const NOT_YET = new Set<string>([])

const pages = docsGroups
  .find((group) => group.title === "Components")!
  .pages.filter((page) => page.href.startsWith("/docs/components/") && !NOT_YET.has(page.href.split("/").pop()!))

// Boards laid out by hand as tables, in place of the examples one under another.
const OWN_BOARDS: Record<string, () => string> = {
  badge: badgeBoard,
  button: buttonBoard,
  "button-group": buttonGroupBoard,
  checkbox: checkboxBoard,
  field: fieldBoard,
  input: inputBoard,
  "input-group": inputGroupBoard,
  label: labelBoard,
  "native-select": nativeSelectBoard,
  "radio-group": radioGroupBoard,
  "segmented-control": segmentedControlBoard,
  slider: sliderBoard,
  switch: switchBoard,
  textarea: textareaBoard,
  toggle: toggleBoard,
  "toggle-group": toggleGroupBoard,
}

/** Each board's file name and the text it should hold. */
export const boardFiles: Record<string, string> = {}
const covered: { slug: string; title: string; demo: string }[] = []
for (const page of pages) {
  const slug = page.href.split("/").pop()!
  const content = componentContent[slug]
  if (!content) continue
  const sections: Section[] = content.sections
    // Right to left needs Arabic glyphs, which Elyx does not take from the system yet.
    .filter((section) => section.example && section.example !== content.demo && !/rtl/.test(section.example))
    .map((section) => ({ id: section.id, title: section.title, text: section.text, example: section.example! }))
  boardFiles[`${slug}.elyx`] = OWN_BOARDS[slug]?.() ?? board(page.title, page.description, content.demo, sections)
  covered.push({ slug, title: page.title, demo: content.demo })
}

/** The board with every component on it. */
export const coverFile = cover(covered)

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  for (const file of readdirSync(BOARDS_DIR).filter((name) => name.endsWith(".elyx") && !boardFiles[name] && `${BOARDS_DIR}/${name}` !== COVER_FILE)) rmSync(`${BOARDS_DIR}/${file}`)
  for (const [file, text] of Object.entries(boardFiles)) writeFileSync(`${BOARDS_DIR}/${file}`, text)
  writeFileSync(COVER_FILE, coverFile)
  console.log(`${BOARDS_DIR}: ${Object.keys(boardFiles).length} boards, and ${COVER_FILE}`)
}
