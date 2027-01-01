/** The Input Group board: what goes inside the field, and the sizes. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const sample = (name: string): Cell => ({ component: "samples.InputGroupSample", props: { sample: name } })

const addons: Table = {
  title: "Add-ons",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 280 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "Search", cells: [sample("search"), { note: "A 16px glyph; the clear × is a 20px icon button." }] },
    { name: "Prefix and copy", cells: [sample("prefix"), { note: "Text before the value, an icon button after it." }] },
    { name: "Country code", cells: [sample("country"), { note: "A select inside the field, no divider." }] },
    { name: "Shortcut", cells: [sample("shortcut"), { note: "A key hint at the end." }] },
  ],
}

const sizes: Table = {
  title: "Sizes",
  gap: 48,
  columns: [{ title: "Size or shape", width: 160 }, { title: "Example", width: 280 }, { title: "Height", width: 320 }],
  rows: [
    { name: "xs", cells: [sample("xs"), { note: "28 · 12px text, 14px icon" }] },
    { name: "sm", cells: [sample("sm"), { note: "32 · 14px icon" }] },
    { name: "default", cells: [sample("default"), { note: "36" }] },
    { name: "lg", cells: [sample("lg"), { note: "40" }] },
    { name: "pill", cells: [sample("pill"), { note: "Fully round; text padded wider at the ends." }] },
  ],
}

export const inputGroupBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/input-group.ts",
    slug: "input-group",
    width: 986,
    title: "Input Group",
    about: [
      "A text field with icons, text or buttons inside the same shape: a search icon, a URL prefix, a copy button, a country code.",
      "The group is the surface, with one ring and no dividers. Icon buttons are 20px, 8px from the edge, and never filled.",
      "Input vs Input Group: one icon, a unit or a clear button fits on Input itself. Reach for Input Group when the field needs text before the value, a select, keys or more than one button.",
    ],
    facts: "4 add-ons · 4 sizes · a pill",
    updated: docsDates["/docs/components/input-group"].date,
    imports: [`import "elyx/samples/input-group.tsx" as samples`],
    tables: [addons, sizes],
  })
