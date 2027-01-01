/** The Button board: every variant at every size, the icons, and every state, as tables. */
import docsDates from "@/lib/docs-dates.json"
import { boardPage, type Cell, type Table } from "../elyx-board-layout"

const VARIANTS = ["default", "secondary", "outline", "soft", "ghost", "destructive", "accent", "accent-soft", "brand", "brand-soft", "link"]

const button = (props: Record<string, string | boolean>, state?: "hover" | "active" | "focus"): Cell => ({
  component: "button.Button",
  props: { children: "Button", ...props },
  state,
})
const withIcon = (icon: string, props: Record<string, string>): Cell => ({ component: "samples.ButtonSample", props: { icon, ...props } })

const variants: Table = {
  title: "Variants and sizes",
  gap: 24,
  columns: [
    { title: "Variant", width: 120 },
    { title: "xs · 28", width: 80 },
    { title: "sm · 32", width: 96 },
    { title: "default · 36", width: 140 },
    { title: "lg · 40", width: 160 },
    { title: "pill · 36", width: 140 },
    ...["icon-xs", "icon-sm", "icon", "icon-lg"].map((title) => ({ title, width: 48 })),
  ],
  rows: VARIANTS.map((variant) => ({
    name: variant,
    cells: [
      ...["xs", "sm", "default", "lg"].map((size) => button({ variant, size })),
      button({ variant, shape: "pill" }),
      ...["icon-xs", "icon-sm", "icon", "icon-lg"].map((size) => (variant === "link" ? null : withIcon("only", { variant, size }))),
    ],
  })),
}

const icons: Table = {
  title: "Icons and padding",
  gap: 48,
  columns: [
    { title: "Size", width: 160 },
    { title: "text only", width: 120 },
    { title: "leading icon", width: 140 },
    { title: "trailing icon", width: 140 },
    { title: "both", width: 160 },
    { title: "Spacing", width: 320 },
  ],
  rows: [
    ["xs", "gap 4 · padding 10, 8 beside an icon · 14px icon"],
    ["sm", "gap 6 · padding 14, 10 beside an icon · 14px icon"],
    ["default", "gap 8 · padding 16, 12 beside an icon · 16px icon"],
    ["lg", "gap 10 · padding 24, 16 beside an icon · 16px icon"],
  ].map(([size, note]) => ({
    name: size,
    cells: [button({ size }), withIcon("start", { size }), withIcon("end", { size }), withIcon("both", { size }), { note }],
  })),
}

const states: Table = {
  title: "States",
  gap: 48,
  columns: [{ title: "Variant", width: 160 }, ...["rest", "hover", "active", "focus-visible", "disabled", "loading", "invalid"].map((title) => ({ title, width: 120 }))],
  rows: VARIANTS.filter((variant) => variant !== "link").map((variant) => ({
    name: variant,
    cells: [
      button({ variant }),
      button({ variant }, "hover"),
      button({ variant }, "active"),
      button({ variant }, "focus"),
      button({ variant, disabled: true }),
      button({ variant, loading: true }),
      { component: "samples.ButtonSample", props: { variant, invalid: true } },
    ],
  })),
}

export const buttonBoard = () =>
  boardPage({
    from: "scripts/elyx-tables/button.ts",
    slug: "button",
    width: 1466,
    sectionGap: 64,
    title: "Button",
    about: [
      "A button, or a link styled as one. Eleven variants, four sizes and four icon-only sizes, in two shapes.",
      "The label rests slightly faded and turns solid on hover, press and focus. Loading keeps the width, and a disabled button stays focusable so a Tooltip can say why.",
    ],
    facts: "11 variants · 4 sizes · 2 shapes",
    updated: docsDates["/docs/components/button"].date,
    imports: [`import "components/ui/button.tsx" as button`, `import "elyx/samples/button.tsx" as samples`],
    tables: [variants, icons, states],
  })
