/** The Badge board: every tone at every emphasis, the sizes, and what a badge holds. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const tone = (name: string, children: string): Cell[] =>
  ["solid", "subtle", "outline", "dot"].map((emphasis) => ({ component: "badge.Badge", props: { tone: name, emphasis, children } }))
const sample = (name: string): Cell => ({ component: "samples.BadgeSample", props: { sample: name } })

const tones: Table = {
  title: "Tones and emphasis",
  gap: 48,
  columns: [{ title: "Tone", width: 160 }, { title: "solid", width: 64 }, { title: "subtle", width: 64 }, { title: "outline", width: 64 }, { title: "dot", width: 112 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "neutral", cells: [...tone("neutral", "Draft"), { note: "--primary solid; subtle is --secondary, the default." }] },
    { name: "brand", cells: [...tone("brand", "Beta"), { note: "Amber: a launch or a beta, never a status." }] },
    { name: "accent", cells: [...tone("accent", "New"), { note: "The blue: something new or linked." }] },
    { name: "success", cells: [...tone("success", "Paid"), { note: "--success: done, paid, live." }] },
    { name: "info", cells: [...tone("info", "Syncing"), { note: "--info: in progress, worth knowing." }] },
    { name: "warning", cells: [...tone("warning", "Expiring"), { note: "Orange: soon to need action." }] },
    { name: "destructive", cells: [...tone("destructive", "Failed"), { note: "--destructive: failed or blocked." }] },
  ],
}

const sizes: Table = {
  title: "Sizes and shape",
  gap: 48,
  hug: true,
  columns: [{ title: "Size", width: 160 }, { title: "Example", width: 200 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "sm", cells: [sample("sm"), { note: "18 high, padding 6, 5 on the side with a dot or icon, gap 5." }] },
    { name: "default", cells: [sample("default"), { note: "22 high, padding 8, 7 on the dot or icon side, gap 6. 12px medium text, radius 6." }] },
    { name: "pill", cells: [sample("pill"), { note: "shape=\"pill\": fully round." }] },
    { name: "count", cells: [sample("count"), { note: "20 high, at least 20 wide, round, mono and tabular so 3 and 12 keep one shape." }] },
  ],
}

const content: Table = {
  title: "Content",
  gap: 48,
  plain: true,
  hug: true,
  columns: [{ title: "Case", width: 160 }, { title: "Example", width: 176 }, { title: "Detail", width: 320 }],
  rows: [
    { name: "Leading icon", cells: [sample("leading"), { note: "A 12px icon before the label; the badge passes its colour to it." }] },
    { name: "Trailing icon", cells: [sample("trailing"), { note: "After the label for a link that leaves the page." }] },
    { name: "Dot", cells: [sample("dot"), { note: "A 6px dot on --secondary: the quietest way to show a status. The word still says it." }] },
    { name: "Long text", cells: [sample("long"), { note: "Truncates with an ellipsis instead of wrapping; the badge never grows past its box." }] },
  ],
}

export const badgeBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/badge.ts",
    slug: "badge",
    width: 1154,
    title: "Badge",
    about: [
      "A short label for a status, a count or a category. Not a button: it says something, it does nothing.",
      "tone picks the colour, emphasis how loud it is: solid, subtle (the default), outline or a dot. 12px medium text, 22 high, radius 6.",
    ],
    facts: "tones · sizes · content",
    updated: docsDates["/docs/components/badge"].date,
    imports: [`import "components/ui/badge.tsx" as badge`, `import "elyx/samples/badge.tsx" as samples`],
    tables: [tones, sizes, content],
  })
