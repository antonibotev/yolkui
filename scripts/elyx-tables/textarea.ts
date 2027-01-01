/** The Textarea board: its height, its states, and a field with its label and messages. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const sample = (name: string, state?: "hover" | "focus"): Cell => ({ component: "samples.TextareaSample", props: { sample: name }, ...(state ? { state } : {}) })

const height: Table = {
  title: "Height",
  gap: 48,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 280 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "default", cells: [sample("default"), { note: "80px: three lines and the 8px padding above and below." }] },
    { name: "rows={6}", cells: [sample("rows"), { note: "Six lines and the padding, 136px. rows sets the least height." }] },
    { name: "Grows", plain: true, cells: [sample("grows"), { note: "Past its least height the field grows with each line; nothing scrolls inside it." }] },
  ],
}

const states: Table = {
  title: "States",
  gap: 48,
  columns: [{ title: "State", width: 160 }, { title: "Example", width: 280 }, { title: "What changes", width: 320 }],
  rows: [
    { name: "rest", cells: [sample("default"), { note: "The soft ring, edge and lift; 80px tall." }] },
    { name: "hover", cells: [sample("default", "hover"), { note: "The ring and edge darken two steps." }] },
    { name: "focus-visible", cells: [sample("filled", "focus"), { note: "A 2px outline from inside the edge to 1px out, at once." }] },
    { name: "filled", cells: [sample("filled"), { note: "The value at full strength; the text wraps." }] },
    { name: "aria-invalid", cells: [sample("invalid"), { note: "A red ring; the message says what is wrong." }] },
    { name: "disabled", cells: [sample("disabled"), { note: "Fades to 60% and leaves the Tab order." }] },
    { name: "read-only", cells: [sample("read-only"), { note: "Full strength on muted, with a flat ring." }] },
  ],
}

const fields: Table = {
  title: "Field",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 280 }, { title: "Wiring", width: 320 }],
  rows: [
    { name: "With a label", cells: [sample("field"), { note: "FieldLabel names the field; clicking it moves focus there." }] },
    { name: "Invalid", cells: [sample("field-invalid"), { note: "FieldError with an icon and words, linked through aria-describedby." }] },
    { name: "Read-only", cells: [sample("field-read-only"), { note: "FieldDescription says who controls the value." }] },
    { name: "Disabled", cells: [sample("field-disabled"), { note: "Native disabled, so the reason goes in a FieldDescription; the label fades with it." }] },
  ],
}

export const textareaBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/textarea.ts",
    slug: "textarea",
    width: 986,
    title: "Textarea",
    about: [
      "A text field for several lines: a message, notes, a description. It grows with its content, so nothing scrolls inside it.",
      "Input's soft surface, states and focus, 80px tall at rest. rows sets the least height in lines; the field still grows past it.",
    ],
    facts: "rows · 7 states · fields",
    updated: docsDates["/docs/components/textarea"].date,
    imports: [`import "elyx/samples/textarea.tsx" as samples`],
    tables: [height, states, fields],
  })
