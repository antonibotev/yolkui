/** The Checkbox board: its label and text, a group with a parent, and every state. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const sample = (name: string): Cell => ({ component: "samples.CheckboxSample", props: { sample: name } })
const state = (props: Record<string, boolean>, state?: "hover" | "focus"): Cell => ({ component: "samples.CheckboxState", props, state })

const content: Table = {
  title: "Content",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 320 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "Label", cells: [state({ on: true }), { note: "FieldLabel around the box, 8 apart; the whole row is the hit area." }] },
    { name: "Description", cells: [sample("description"), { note: "FieldDescription lines up with the label's text, 24 in." }] },
    { name: "Invalid", cells: [sample("invalid"), { note: "FieldError lines up the same way, with its mark." }] },
    { name: "Group", cells: [sample("group"), { note: "CheckboxGroup with a FieldLegend; the parent is mixed while only some children are on, the children 24 in." }] },
  ],
}

const states: Table = {
  title: "States",
  gap: 48,
  columns: [{ title: "State", width: 160 }, { title: "Example", width: 176 }, { title: "What changes", width: 320 }],
  rows: [
    { name: "unchecked", cells: [state({}), { note: "The field's soft surface: ring, edge and lift." }] },
    { name: "hover", cells: [state({}, "hover"), { note: "The ring and edge darken; hovering the label does the same." }] },
    { name: "checked", cells: [state({ on: true }), { note: "Fills with primary; a 12px check in primary-foreground, a 1.5px line." }] },
    { name: "checked hover", cells: [state({ on: true }, "hover"), { note: "Primary darkens one step." }] },
    { name: "indeterminate", cells: [state({ mixed: true }), { note: "A parent while only some children are on: a dash in place of the check." }] },
    { name: "focus-visible", cells: [state({}, "focus"), { note: "A 2px outline 2px off the box, at once." }] },
    { name: "aria-invalid", cells: [state({ invalid: true }), { note: "A red ring while unchecked; the error says why." }] },
    { name: "disabled", cells: [state({ disabled: true }), { note: "Fades to 60% with its label, once; stays focusable so a tooltip can say why." }] },
    { name: "read-only", cells: [state({ on: true, readOnly: true }), { note: "Full strength and submitted; it cannot change, and the pointer stays an arrow." }] },
  ],
}

export const checkboxBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/checkbox.ts",
    slug: "checkbox",
    width: 1026,
    title: "Checkbox",
    about: [
      "An on and off choice that submits with a form, or one of several in a group. A parent box goes mixed while only some of its children are on.",
      "Off wears the field's soft surface; on fills with primary and a 12px check, so the two states differ by more than a tick. 16px, radius 4, a 24px hit area.",
    ],
    facts: "label, description, error · a group · 9 states",
    updated: docsDates["/docs/components/checkbox"].date,
    imports: [`import "elyx/samples/checkbox.tsx" as samples`],
    tables: [content, states],
  })
