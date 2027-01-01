/** The Switch board: its two sizes, its label and text, and every state. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const sample = (name: string): Cell => ({ component: "samples.SwitchSample", props: { sample: name } })
const state = (props: Record<string, boolean>, state?: "hover" | "focus"): Cell => ({ component: "samples.SwitchState", props, state })

const sizes: Table = {
  title: "Sizes",
  gap: 48,
  columns: [{ title: "Size", width: 160 }, { title: "Example", width: 96 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "default", cells: [sample("default"), { note: "40×20; the thumb 24×20 off, 22×18 on." }] },
    { name: "sm", cells: [sample("sm"), { note: "32×16; the thumb 20×16 off, 18×14 on. Beside a label it sits 2 down." }] },
  ],
}

const content: Table = {
  title: "Content",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 320 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "Label", cells: [state({ on: true }), { note: "FieldLabel around the switch, 8 apart; the whole row is the hit area." }] },
    { name: "Description", cells: [sample("description"), { note: "FieldDescription lines up with the label's text: 48 in, or 40 beside an sm switch." }] },
    { name: "Small", cells: [sample("small"), { note: "size=\"sm\" beside a label: 2 down, so it centres on the first line." }] },
    { name: "Invalid", cells: [sample("invalid"), { note: "FieldError lines up the same way, with its mark." }] },
  ],
}

const states: Table = {
  title: "States",
  gap: 48,
  columns: [{ title: "State", width: 160 }, { title: "Example", width: 176 }, { title: "What changes", width: 320 }],
  rows: [
    { name: "off", cells: [state({}), { note: "A gray track holds the soft thumb flush: 24 wide, the track's full height." }] },
    { name: "on", cells: [state({ on: true }), { note: "The track fills with primary; the thumb slides 16 and shrinks to 22×18, so 1px of track shows around it." }] },
    { name: "hover", cells: [state({}, "hover"), { note: "The off track darkens one step; the thumb stays as it is." }] },
    { name: "on hover", cells: [state({ on: true }, "hover"), { note: "Primary darkens one step." }] },
    { name: "focus-visible", cells: [state({}, "focus"), { note: "A 2px outline 2px off the track, at once." }] },
    { name: "aria-invalid", cells: [state({ invalid: true }), { note: "Off, the track and thumb take a red ring; the error says why." }] },
    { name: "disabled", cells: [state({ disabled: true }), { note: "Fades to 60% with its label, once; stays focusable so a tooltip can say why." }] },
    { name: "read-only", cells: [state({ on: true, readOnly: true }), { note: "Full strength; it cannot change, and the pointer stays an arrow." }] },
  ],
}

export const switchBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/switch.ts",
    slug: "switch",
    width: 1026,
    title: "Switch",
    about: [
      "A setting that takes effect at once, with no Save button. For a choice that waits for a form, use a Checkbox.",
      "Off, a gray track holds the soft thumb flush; on, the track fills with primary and the thumb slides to the end and shrinks, so 1px of track shows around it. 40×20, or 32×16 at sm.",
    ],
    facts: "2 sizes · label, description, error · 8 states",
    updated: docsDates["/docs/components/switch"].date,
    imports: [`import "elyx/samples/switch.tsx" as samples`],
    tables: [sizes, content, states],
  })
