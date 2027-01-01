/** The Button Group board: every variant with its seam, the layouts, and groups with a field. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const variant = (name: string): Cell => ({ component: "samples.ButtonGroupVariant", props: { variant: name } })
const sample = (name: string): Cell => ({ component: "samples.ButtonGroupSample", props: { sample: name } })

const variants: Table = {
  title: "Variants",
  gap: 48,
  columns: [{ title: "Variant", width: 160 }, { title: "Group", width: 200 }, { title: "Separator", width: 264 }, { title: "Seam", width: 320 }],
  rows: [
    { name: "default", cells: [variant("default"), { code: "--primary-separator" }, { note: "A solid 1px line between the fills." }] },
    { name: "secondary", cells: [variant("secondary"), { code: "--secondary-separator" }, { note: "A solid 1px line between the fills." }] },
    { name: "outline", cells: [variant("outline"), { note: "none" }, { note: "No separator: the buttons share one border, each after the first drops its leading edge." }] },
    { name: "soft", cells: [variant("soft"), { code: "--soft-ring" }, { note: "Ring, edge and lift are drawn once, on the group; the separator matches the ring." }] },
    { name: "ghost", cells: [variant("ghost"), { code: "foreground/10" }, { note: "No fill, so a faint line marks the seam." }] },
    { name: "destructive", cells: [variant("destructive"), { code: "--destructive-separator" }, { note: "A solid 1px line between the fills." }] },
    { name: "accent", cells: [variant("accent"), { code: "--accent-primary-separator" }, { note: "Translucent, drawn as a ring over the fill, so no gap shows through." }] },
    { name: "accent-soft", cells: [variant("accent-soft"), { code: "--accent-primary-separator" }, { note: "The same line; the coloured ring is drawn once, on the group." }] },
    { name: "brand", cells: [variant("brand"), { code: "--brand-separator" }, { note: "Translucent, drawn as a ring over the fill." }] },
    { name: "brand-soft", cells: [variant("brand-soft"), { code: "--brand-separator" }, { note: "The same line; the ring is drawn once, on the group." }] },
    { name: "link", cells: [variant("link"), { code: "foreground/10" }, { note: "No fill, so a faint line marks the seam." }] },
  ],
}

const configurations: Table = {
  title: "Configurations",
  gap: 48,
  plain: true,
  hug: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 360 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "Nested", cells: [sample("nested"), { note: "Groups nest with 8 between them." }] },
    { name: "Split button", cells: [sample("split"), { note: "An action and its menu, one seam." }] },
    { name: "With text", cells: [sample("text"), { note: "ButtonGroupText holds static context." }] },
    { name: "Vertical", cells: [sample("vertical"), { note: "orientation=\"vertical\" stacks the buttons." }] },
    { name: "Sizes", cells: [sample("sizes"), { note: "Set on each Button: sm, default, lg." }] },
    { name: "Focus", cells: [sample("focus"), { note: "The focused button rises above its neighbours." }] },
  ],
}

const fields: Table = {
  title: "With a field",
  gap: 48,
  plain: true,
  hug: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 360 }, { title: "The seam", width: 320 }],
  rows: [
    { name: "Soft button", cells: [sample("field-soft"), { note: "The group draws one ring; a separator marks the seam." }] },
    { name: "Default button", cells: [sample("field-default"), { note: "The field keeps its own ring at the seam." }] },
    { name: "Accent-soft button", cells: [sample("field-accent"), { note: "The coloured ring steps 1px over the field's edge." }] },
    { name: "Buttons on both sides", cells: [sample("field-between"), { note: "The field takes the room between them." }] },
    { name: "Pill", cells: [sample("pill"), { note: "A pill child rounds the whole group." }] },
  ],
}

export const buttonGroupBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/button-group.ts",
    slug: "button-group",
    width: 1218,
    sectionGap: 64,
    title: "Button Group",
    about: [
      "Joins buttons, and fields with buttons, into one control: a split button, pagination arrows, a search field with its submit.",
      "The group owns layout, never style. Variant and size stay on each Button, and a separator takes the colour of the button before it.",
    ],
    facts: "11 variants · 2 orientations · fields",
    updated: docsDates["/docs/components/button-group"].date,
    imports: [`import "elyx/samples/button-group.tsx" as samples`],
    tables: [variants, configurations, fields],
  })
