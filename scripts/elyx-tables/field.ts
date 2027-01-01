/** The Field board: its parts, its orientations, and fields in groups. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const sample = (name: string): Cell => ({ component: "samples.FieldSample", props: { sample: name } })

const parts: Table = {
  title: "Parts",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 320 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "Label and description", cells: [sample("description"), { note: "FieldLabel 14/500 above the control, FieldDescription 12 muted below it, 6 apart." }] },
    { name: "Invalid", cells: [sample("invalid"), { note: "FieldError: a 14px mark and words in red, read once as it appears." }] },
    { name: "Several errors", cells: [sample("errors"), { note: "A form library's errors, each message once; several become a list." }] },
    { name: "Disabled", cells: [sample("disabled"), { note: "The label fades with the control, once; the description stays readable." }] },
  ],
}

const orientation: Table = {
  title: "Orientation",
  gap: 48,
  columns: [{ title: "Orientation", width: 160 }, { title: "Example", width: 320 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "vertical", cells: [sample("vertical"), { note: "The default: label, control and text stacked, 6 apart." }] },
    { name: "horizontal", cells: [sample("horizontal"), { note: "The control beside its label, 8 apart, on the label's first line." }] },
    { name: "FieldContent", cells: [sample("content"), { note: "Holds the label and its description beside the control." }] },
    { name: "responsive", cells: [sample("responsive"), { note: "Stacked until its FieldGroup is md wide, then the label beside the control." }] },
  ],
}

const groups: Table = {
  title: "Groups",
  gap: 48,
  columns: [{ title: "Part", width: 160 }, { title: "Example", width: 320 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "FieldSet", cells: [sample("set"), { note: "A real fieldset: FieldLegend 14/600 is read on entering the group, 12 above the fields." }] },
    { name: "FieldGroup", cells: [sample("group"), { note: "Stacks fields 24 apart." }] },
    { name: "FieldSeparator", cells: [sample("separator"), { note: "A 1px line with optional text, cut out on the surface's colour." }] },
  ],
}

export const fieldBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/field.ts",
    slug: "field",
    width: 1026,
    title: "Field",
    about: [
      "Wraps a form control with its label, description and error, and wires them together through Base UI's ids. Nothing to link by hand.",
      "The label is 14/500 above the control, the text 12 below it, 6 apart. Red is never the only signal: an error carries a mark and words.",
    ],
    facts: "4 parts · 4 orientations · groups",
    updated: docsDates["/docs/components/field"].date,
    imports: [`import "elyx/samples/field.tsx" as samples`],
    tables: [parts, orientation, groups],
  })
