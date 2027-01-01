/** The Radio Group board: the group's layouts and every state of a circle. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const sample = (name: string): Cell => ({ component: "samples.RadioGroupSample", props: { sample: name } })
const state = (props: Record<string, boolean>, state?: "hover" | "focus"): Cell => ({ component: "samples.RadioState", props, state })

const group: Table = {
  title: "Group",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 320 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "Vertical", cells: [sample("vertical"), { note: "The default: items 12 apart under a FieldLegend; Tab enters the group once, arrows move the choice." }] },
    { name: "Descriptions", cells: [sample("descriptions"), { note: "A FieldDescription under each label lines up with its text, 24 in; items move 16 apart." }] },
    { name: "Horizontal", cells: [sample("horizontal"), { note: "orientation=\"horizontal\": a row 24 apart, the legend on its own line above." }] },
    { name: "Invalid", cells: [sample("invalid"), { note: "Every circle takes the red ring; FieldError says why, once." }] },
  ],
}

const states: Table = {
  title: "States",
  gap: 48,
  columns: [{ title: "State", width: 160 }, { title: "Example", width: 144 }, { title: "What changes", width: 320 }],
  rows: [
    { name: "unchecked", cells: [state({}), { note: "Checkbox's soft surface on a circle: ring, edge and lift." }] },
    { name: "hover", cells: [state({}, "hover"), { note: "The ring and edge darken; hovering the label does the same." }] },
    { name: "checked", cells: [state({ on: true }), { note: "Fills with primary around a 6px dot in primary-foreground." }] },
    { name: "checked hover", cells: [state({ on: true }, "hover"), { note: "Primary darkens one step." }] },
    { name: "focus-visible", cells: [state({}, "focus"), { note: "A 2px outline 2px off the circle, at once." }] },
    { name: "aria-invalid", cells: [state({ invalid: true }), { note: "A red ring while unchecked; the error says why." }] },
    { name: "disabled", cells: [state({ disabled: true }), { note: "Fades to 60% with its label, once; arrow keys still reach it." }] },
    { name: "read-only", cells: [state({ on: true, readOnly: true }), { note: "Full strength and submitted; it cannot change." }] },
  ],
}

export const radioGroupBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/radio-group.ts",
    slug: "radio-group",
    width: 1026,
    title: "Radio Group",
    about: [
      "One choice from a short list, all of it in view. Arrow keys move the choice; Tab enters and leaves the group as one stop.",
      "Checkbox's surface on a circle: off is soft, on fills with primary around a 6px dot. For a long list use a Select.",
    ],
    facts: "vertical, descriptions, horizontal, invalid · 8 states",
    updated: docsDates["/docs/components/radio-group"].date,
    imports: [`import "elyx/samples/radio-group.tsx" as samples`],
    tables: [group, states],
  })
