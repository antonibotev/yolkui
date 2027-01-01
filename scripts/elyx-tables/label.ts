/** The Label board: beside a control, and in a Field. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const sample = (name: string): Cell => ({ component: "samples.LabelSample", props: { sample: name } })

const uses: Table = {
  title: "Uses",
  gap: 48,
  plain: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 280 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "After a radio", cells: [sample("radio"), { note: "14/500, 8 after the control; htmlFor points it at the control." }] },
    { name: "After a checkbox", cells: [sample("checkbox"), { note: "Clicking the label toggles the box, so the whole row is the hit area." }] },
    { name: "Disabled", cells: [sample("disabled"), { note: "Fades with a disabled control, once, and shows the not-allowed cursor." }] },
    { name: "In a Field", cells: [sample("field"), { note: "Inside a Field use FieldLabel: it also wires the description and error." }] },
  ],
}

export const labelBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/label.ts",
    slug: "label",
    width: 986,
    title: "Label",
    about: [
      "Label names a control that sits outside a Field. Point it at the control with htmlFor: a click then focuses or toggles the control, and a screen reader reads the label as its name.",
      "The text uses the label role, 14px medium. After a Checkbox, Radio or Switch, it fades with a disabled one. Inside a Field, use FieldLabel instead: it also links the description and the error.",
    ],
    facts: "beside a control · in a Field",
    updated: docsDates["/docs/components/label"].date,
    imports: [`import "elyx/samples/label.tsx" as samples`],
    tables: [uses],
  })
