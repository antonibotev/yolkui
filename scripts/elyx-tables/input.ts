/** The Input board: sizes, add-ons, states, a field with its label and error, and Textarea. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const sample = (name: string, state?: "hover" | "focus"): Cell => ({ component: "samples.InputSample", props: { sample: name }, ...(state ? { state } : {}) })

const sizes: Table = {
  title: "Sizes",
  gap: 48,
  columns: [{ title: "Size or shape", width: 160 }, { title: "Example", width: 280 }, { title: "Height", width: 320 }],
  rows: [
    { name: "xs", cells: [sample("xs"), { note: "28 · 12px text" }] },
    { name: "sm", cells: [sample("sm"), { note: "32" }] },
    { name: "default", cells: [sample("default"), { note: "36" }] },
    { name: "lg", cells: [sample("lg"), { note: "40" }] },
    { name: "pill", cells: [sample("pill"), { note: "Fully round; text padded wider at the ends." }] },
  ],
}

const addons: Table = {
  title: "Icons and add-ons",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 280 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "Search", cells: [sample("search"), { note: "A 16px glyph; the clear × is a 20px icon button." }] },
    { name: "Password", cells: [sample("password"), { note: "The eye shows the text; a 20px icon button." }] },
    { name: "Number with a unit", cells: [sample("unit"), { note: "The unit sits at the end, muted." }] },
    { name: "File", cells: [sample("file"), { note: "FileInput: a Choose file segment at the start, its line the field's ring; the hint muted after it." }] },
    { name: "File chosen", cells: [sample("file-chosen"), { note: "The file's name in full strength, cut in the middle when long; a 20px × removes it." }] },
  ],
}

const states: Table = {
  title: "States",
  gap: 48,
  columns: [{ title: "State", width: 160 }, { title: "Example", width: 280 }, { title: "What changes", width: 320 }],
  rows: [
    { name: "rest", cells: [sample("default"), { note: "The soft ring, edge and lift." }] },
    { name: "hover", cells: [sample("default", "hover"), { note: "The ring and edge darken two steps." }] },
    { name: "focus-visible", cells: [sample("filled", "focus"), { note: "A 2px outline from inside the edge to 1px out, at once." }] },
    { name: "filled", cells: [sample("filled"), { note: "The value at full strength." }] },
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
    { name: "With a description", cells: [sample("field"), { note: "FieldDescription below, linked through aria-describedby." }] },
    { name: "Invalid", cells: [sample("field-invalid"), { note: "FieldError with an icon and words, linked the same way." }] },
  ],
}

const textarea: Table = {
  title: "Textarea",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 280 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "Textarea", cells: [sample("textarea"), { note: "The same surface and states; it grows with its content." }] },
  ],
}

export const inputBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/input.ts",
    slug: "input",
    width: 986,
    title: "Input",
    about: [
      "A text field that lines up with Button, keeps the browser's autofill yellow out, and says what is wrong in words, not only in red.",
      "Wears the soft surface: a quiet ring, a lit edge and a small lift. Focus shows at once; disabled fades to 60% and read-only stays readable on muted.",
      "Input vs Input Group: one icon, a unit or a clear button fits on Input itself. For text before the value, a select, keys or more than one button, use Input Group.",
    ],
    facts: "4 sizes · 7 states · fields",
    updated: docsDates["/docs/components/input"].date,
    imports: [`import "elyx/samples/input.tsx" as samples`],
    tables: [sizes, addons, states, fields, textarea],
  })
