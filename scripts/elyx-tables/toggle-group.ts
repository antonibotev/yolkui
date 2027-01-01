/** The Toggle Group board: what can be pressed, joined and apart, and the sizes. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const size = (name: string): Cell => ({ component: "samples.ToggleGroupSize", props: { size: name } })
const sample = (name: string): Cell => ({ component: "samples.ToggleGroupSample", props: { sample: name } })

const selection: Table = {
  title: "Selection",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 112 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "Single", cells: [sample("single"), { note: "One pressed at a time, or none: pressing the on item turns it off." }] },
    { name: "Multiple", cells: [sample("multiple"), { note: "multiple: any number pressed. Items keep 4 apart (spacing 1)." }] },
    { name: "Disabled item", cells: [sample("disabled"), { note: "One item faded to 60%, still in the arrow order so a tooltip can say why." }] },
    { name: "Focus", cells: [sample("focus"), { note: "Arrow keys move focus; Space or Enter presses. The outline sits above the neighbours." }] },
  ],
}

const variants: Table = {
  title: "Variants and spacing",
  gap: 48,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 224 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "default", cells: [sample("default"), { note: "Toggle's default variant, 4 apart." }] },
    { name: "outline", cells: [sample("outline"), { note: "spacing={0} joins the items: only the ends keep their radius, and the seams share one border." }] },
    { name: "vertical", cells: [sample("vertical"), { note: "orientation=\"vertical\": a column as wide as its widest item; Up and Down move focus." }] },
    { name: "ghost + fill", cells: [sample("fill"), { note: "The state of an item: the pressed icon fills." }] },
  ],
}

const sizes: Table = {
  title: "Sizes",
  gap: 48,
  columns: [{ title: "Size", width: 160 }, { title: "Example", width: 296 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "xs", cells: [size("xs"), { note: "28 high, 14px icons, 12px labels." }] },
    { name: "sm", cells: [size("sm"), { note: "32 high." }] },
    { name: "default", cells: [size("default"), { note: "36 high." }] },
    { name: "lg", cells: [size("lg"), { note: "40 high." }] },
  ],
}

export const toggleGroupBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/toggle-group.ts",
    slug: "toggle-group",
    width: 1002,
    title: "Toggle Group",
    about: [
      "A set of toggles that work together: text alignment, formatting. One or several can be pressed.",
      "The items take the group's variant and size, 4 apart. spacing={0} joins them into one control with shared seams.",
    ],
    facts: "single · multiple · joined",
    updated: docsDates["/docs/components/toggle-group"].date,
    imports: [`import "elyx/samples/toggle-group.tsx" as samples`],
    tables: [selection, variants, sizes],
  })
