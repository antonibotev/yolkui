/** The Slider board: one value and a range, marks, a vertical track, and every state. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const sample = (name: string, state?: "hover" | "focus"): Cell => ({ component: "samples.SliderSample", props: { sample: name }, state })

const values: Table = {
  title: "Values",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 320 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "Single", cells: [sample("single"), { note: "Label and value share the first line, 12 apart; the track takes the second, 8 below." }] },
    { name: "Range", cells: [sample("range"), { note: "Two thumbs; --primary runs between them." }] },
    { name: "Marks", cells: [sample("marks"), { note: "A 6px tick at each mark, --muted-foreground 40%; numbers 8 below in mono." }] },
    { name: "Mark labels", cells: [sample("mark-labels"), { note: "Words for the marks; the end labels align to the ends." }] },
    { name: "In a Field", cells: [sample("field"), { note: "FieldLabel and FieldDescription, 6 below the track." }] },
  ],
}

const vertical: Table = {
  title: "Vertical",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 72 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "Vertical", cells: [sample("vertical"), { note: "orientation=\"vertical\": a 4px track at least 160 high, filled from the bottom. Up raises the value." }] },
  ],
}

const states: Table = {
  title: "States",
  gap: 48,
  columns: [{ title: "State", width: 160 }, { title: "Example", width: 320 }, { title: "What changes", width: 320 }],
  rows: [
    { name: "rest", cells: [sample("rest"), { note: "A 4px --muted track, --primary up to the thumb. The thumb is the Switch's: 20 round, --switch-thumb." }] },
    { name: "hover", cells: [sample("rest", "hover"), { note: "The thumb lifts: shadow 2px down, 6 blur, its ring 22% to 32%. On dark the fill steps up to gray-500." }] },
    { name: "focus-visible", cells: [sample("rest", "focus"), { note: "A 2px outline 2px off the thumb, at once." }] },
    { name: "aria-invalid", cells: [sample("invalid"), { note: "The thumb takes a --destructive ring; FieldError says why." }] },
    { name: "disabled", cells: [sample("disabled"), { note: "Fades to 60% once. Native-disabled: it leaves the Tab order, so say why in a FieldDescription." }] },
  ],
}

export const sliderBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/slider.ts",
    slug: "slider",
    width: 1026,
    title: "Slider",
    about: [
      "A value someone sets by dragging: volume, a price range, an opacity. Arrow keys step it; Page Up and Page Down take bigger steps.",
      "A 4px --muted track filled with --primary, and the Switch's 20px thumb. The label and the value share the line above.",
    ],
    facts: "single · range · marks",
    updated: docsDates["/docs/components/slider"].date,
    imports: [`import "elyx/samples/slider.tsx" as samples`],
    tables: [values, vertical, states],
  })
