/** The Toggle board: the variants, the sizes, every state, and fill for the state of an item. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const size = (props: Record<string, string>): Cell => ({ component: "samples.ToggleSize", props })
const state = (props: Record<string, boolean>, state?: "hover" | "active" | "focus"): Cell => ({ component: "samples.ToggleState", props, state })
const sample = (name: string): Cell => ({ component: "samples.ToggleSample", props: { sample: name } })

const variants: Table = {
  title: "Variants",
  gap: 48,
  columns: [{ title: "Variant", width: 160 }, { title: "Example", width: 168 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "default", cells: [sample("default"), { note: "No fill at rest, the label in --muted-foreground. On: --secondary-active and --foreground." }] },
    { name: "outline", cells: [sample("outline"), { note: "Outline Button's edge and fill. On: --secondary-hover, a step softer than default's, since the edge already frames it." }] },
    { name: "ghost", cells: [sample("ghost"), { note: "No fill in either state, so it needs fill: the icon fills when on. A warning in development without it." }] },
  ],
}

const sizes: Table = {
  title: "Sizes",
  gap: 48,
  columns: [{ title: "Size", width: 160 }, { title: "Example", width: 240 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "xs", cells: [size({ size: "xs" }), { note: "28 high, 12px label, 14px icon. Padding 10, 8 on the icon side, gap 4." }] },
    { name: "sm", cells: [size({ size: "sm" }), { note: "32 high, 16px icon. Padding 12, 8 on the icon side, gap 4." }] },
    { name: "default", cells: [size({ size: "default" }), { note: "36 high. Padding 16, 12 on the icon side, gap 8. Icon-only is a 36 square." }] },
    { name: "lg", cells: [size({ size: "lg" }), { note: "40 high. Padding 24, 16 on the icon side, gap 10." }] },
    { name: "pill", cells: [size({ shape: "pill" }), { note: "shape=\"pill\": fully round at any size." }] },
  ],
}

const states: Table = {
  title: "States",
  gap: 48,
  columns: [{ title: "State", width: 160 }, { title: "Example", width: 104 }, { title: "What changes", width: 320 }],
  rows: [
    { name: "off", cells: [state({}), { note: "The label and icon in --muted-foreground." }] },
    { name: "hover", cells: [state({}, "hover"), { note: "--accent behind, the label at full strength." }] },
    { name: "active", cells: [state({}, "active"), { note: "--accent-active while pressed." }] },
    { name: "data-pressed", cells: [state({ on: true }), { note: "On: --secondary-active and --foreground. Hover adds nothing." }] },
    { name: "pressed, active", cells: [state({ on: true }, "active"), { note: "--toggle-active while an on toggle is pressed again." }] },
    { name: "focus-visible", cells: [state({}, "focus"), { note: "A 2px outline 2px off the edge, at once." }] },
    { name: "disabled", cells: [state({ disabled: true }), { note: "Full-strength label faded to 60%, once; stays focusable so a tooltip can say why." }] },
  ],
}

const item: Table = {
  title: "Item state",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 184 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "ghost + fill", cells: [sample("ghost"), { note: "Saved or not: the filled icon is the only sign, as in a list row." }] },
    { name: "default + fill", cells: [sample("default-fill"), { note: "The icon fills on top of the on fill." }] },
    { name: "outline + fill", cells: [sample("outline-fill"), { note: "Use an icon that has a filled form: star, bookmark, pin, heart." }] },
  ],
}

export const toggleBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/toggle.ts",
    slug: "toggle",
    width: 946,
    title: "Toggle",
    about: [
      "A button that stays pressed or not: Bold, Mute, Pin. Three variants, four sizes, and a fill for the state of an item.",
      "Off, it rests in --muted-foreground with no fill; on, it takes --secondary-active. Disabled stays focusable, so a tooltip can say why.",
    ],
    facts: "variants · sizes · states · fill",
    updated: docsDates["/docs/components/toggle"].date,
    imports: [`import "elyx/samples/toggle.tsx" as samples`],
    tables: [variants, sizes, states, item],
  })
