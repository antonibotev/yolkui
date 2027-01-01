/** The Segmented Control board: the sizes, what an item holds, and every state. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const range = (props: Record<string, string>, state?: "hover"): Cell => ({ component: "samples.SegmentedControlRange", props, state })
const sample = (name: string): Cell => ({ component: "samples.SegmentedControlSample", props: { sample: name } })

const sizes: Table = {
  title: "Sizes",
  gap: 48,
  columns: [{ title: "Size", width: 160 }, { title: "Example", width: 280 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "xs", cells: [range({ size: "xs" }), { note: "28 high, 12px labels, padding 10." }] },
    { name: "sm", cells: [range({ size: "sm" }), { note: "32 high, padding 12." }] },
    { name: "default", cells: [range({ size: "default" }), { note: "36 high, padding 16." }] },
    { name: "lg", cells: [range({ size: "lg" }), { note: "40 high, padding 24." }] },
    { name: "pill", cells: [range({ shape: "pill" }), { note: "shape=\"pill\": the track and the indicator fully round." }] },
  ],
}

const content: Table = {
  title: "Content",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 320 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "Text", cells: [range({}), { note: "Every item as wide as the widest. The selection is a --segment-indicator surface with the soft shadow, sliding on --segment-track." }] },
    { name: "Icons", cells: [sample("icons"), { note: "A 16px icon before the label: 12 on the icon side, gap 8." }] },
    { name: "Icon only", cells: [sample("icon-only"), { note: "A 36 square per item. Give each an aria-label." }] },
    { name: "Full width", cells: [sample("full"), { note: "Given a width, the items share it equally." }] },
  ],
}

const states: Table = {
  title: "States",
  gap: 48,
  columns: [{ title: "State", width: 160 }, { title: "Example", width: 288 }, { title: "What changes", width: 320 }],
  rows: [
    { name: "rest", cells: [range({}), { note: "Unselected labels at --secondary-foreground 65% (70% on dark); the selected one in --soft-foreground." }] },
    { name: "hover", cells: [range({}, "hover"), { note: "The label comes to full strength. No fill: the sliding selection is the feedback." }] },
    { name: "focus-visible", cells: [sample("focus"), { note: "A 2px outline 2px off the selected item, at once." }] },
    { name: "disabled", cells: [sample("disabled"), { note: "Full-strength label faded to 60%; stays focusable so a tooltip can say why." }] },
  ],
}

export const segmentedControlBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/segmented-control.ts",
    slug: "segmented-control",
    width: 1026,
    title: "Segmented Control",
    about: [
      "One value out of a few, always set: a range, a view, a theme. The selection slides between items of equal width.",
      "A --segment-indicator surface with the soft shadow on --segment-track; the other labels rest at 65%. Sizes match Button: 28 · 32 · 36 · 40.",
    ],
    facts: "sizes · content · states",
    updated: docsDates["/docs/components/segmented-control"].date,
    imports: [`import "elyx/samples/segmented-control.tsx" as samples`],
    tables: [sizes, content, states],
  })
