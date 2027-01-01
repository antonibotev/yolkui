/** The Native Select board: the variants, the sizes, invalid, and a select in a Button Group. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const sample = (name: string): Cell => ({ component: "samples.NativeSelectSample", props: { sample: name } })

const variants: Table = {
  title: "Variants",
  gap: 48,
  columns: [{ title: "Variant", width: 160 }, { title: "Example", width: 280 }, { title: "Use", width: 320 }],
  rows: [
    { name: "soft", cells: [sample("soft"), { note: "The default: Input's surface, for a select in a form." }] },
    { name: "outline", cells: [sample("outline"), { note: "The outline Button's border and fill, for a select on its own: a sort, a filter, a page size." }] },
    { name: "secondary", cells: [sample("secondary"), { note: "The secondary Button's fill, for a filter above a list or a table." }] },
    { name: "Placeholder", plain: true, cells: [sample("placeholder"), { note: "An empty, disabled first option is the placeholder, shown in the muted color." }] },
  ],
}

const sizes: Table = {
  title: "Sizes",
  gap: 48,
  columns: [{ title: "Size", width: 160 }, { title: "Example", width: 280 }, { title: "Height", width: 320 }],
  rows: [
    { name: "xs", cells: [sample("xs"), { note: "28 · 12px text, 14px chevron" }] },
    { name: "sm", cells: [sample("sm"), { note: "32 · 14px chevron" }] },
    { name: "default", cells: [sample("soft"), { note: "36" }] },
    { name: "lg", cells: [sample("lg"), { note: "40" }] },
    { name: "pill", cells: [sample("pill"), { note: "Fully round; text padded wider at the start." }] },
  ],
}

const invalid: Table = {
  title: "Invalid",
  gap: 48,
  columns: [{ title: "Variant", width: 160 }, { title: "Example", width: 280 }, { title: "Use", width: 320 }],
  rows: [
    { name: "soft", cells: [sample("soft-invalid"), { note: "Input's red ring; hover darkens only the edge." }] },
    { name: "outline", cells: [sample("outline-invalid"), { note: "The border turns red." }] },
    { name: "secondary", cells: [sample("secondary-invalid"), { note: "A 1px red ring inside the fill." }] },
  ],
}

const group: Table = {
  title: "In a group",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 280 }, { title: "The seam", width: 320 }],
  rows: [
    { name: "Soft select", cells: [sample("group-soft"), { note: "A field to the group: square inner corners, one line at the seam; the Input takes the rest." }] },
    { name: "Outline select", cells: [sample("group-outline"), { note: "Shares its border with the button beside it, as outline Buttons do." }] },
  ],
}

export const nativeSelectBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/native-select.ts",
    slug: "native-select",
    width: 986,
    sectionGap: 64,
    title: "Native Select",
    about: [
      "The browser's own select, dressed. The open list is the system's, so it works the same on every phone and screen reader.",
      "Soft is the default, for forms; outline and secondary are for a select on its own. A disabled empty option is the placeholder, muted.",
    ],
    facts: "3 variants · 4 sizes · a pill",
    updated: docsDates["/docs/components/native-select"].date,
    imports: [`import "elyx/samples/native-select.tsx" as samples`],
    tables: [variants, sizes, invalid, group],
  })
