import * as React from "react"

import { cn } from "@/lib/utils"

type Row = Record<string, unknown>

interface BarListProps extends Omit<React.ComponentProps<"ul">, "title" | "children" | "color"> {
  /** The rows: one object for each line of the list. */
  data: Row[]
  /** The key in each row that names it: the page, the country. */
  index: string
  /** The key in each row that holds the value. */
  category: string
  /** What the list shows. A screen reader reads it as the list's name. */
  title: string
  /** Writes the values. */
  valueFormatter?: (value: number) => string
  /** The order of the rows, by value. "none" keeps the order of the data. */
  sortOrder?: "descending" | "ascending" | "none"
  /** Where a row leads. The whole row becomes the link. */
  href?: (row: Row) => string | undefined
  /** Any CSS color. */
  color?: string
}

// One locale, so the server and the browser write the same text.
const numberFormat = new Intl.NumberFormat("en-US")

/**
 * A ranking: names, each over a bar as long as its value, with the values at the
 * end. The longest bar fills the width. A row without a value keeps its place.
 */
function BarList({ data, index, category, title, valueFormatter = (value) => numberFormat.format(value), sortOrder = "descending", href, color = "var(--chart-1)", className, ...props }: BarListProps) {
  const rows = data.map((row) => {
    const value = row[category]
    return { row, name: String(row[index]), value: typeof value === "number" && Number.isFinite(value) ? value : undefined }
  })
  if (sortOrder !== "none") {
    const sign = sortOrder === "descending" ? -1 : 1
    // Rows without a value go last, in either order.
    rows.sort((a, b) => (a.value === undefined || b.value === undefined ? Number(a.value === undefined) - Number(b.value === undefined) : sign * (a.value - b.value)))
  }
  const most = Math.max(0, ...rows.map(({ value }) => value ?? 0))

  return (
    <ul
      data-slot="bar-list"
      aria-label={title}
      // The values share one column, so every bar measures against the same width.
      className={cn("grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 font-sans text-body-sm text-foreground", className)}
      {...props}
    >
      {rows.map(({ row, name, value }, i) => {
        const to = href?.(row)
        const label = <span className="relative block truncate">{name}</span>
        return (
          <li key={i} data-slot="bar-list-item" className="group/item relative col-span-2 grid h-8 grid-cols-subgrid items-center">
            <div className="relative col-start-1 row-start-1 h-full" aria-hidden>
              {value && value > 0 ? (
                <span
                  data-slot="bar-list-bar"
                  className="absolute inset-y-0 start-0 rounded-xs bg-current opacity-12 group-has-[a:hover]/item:opacity-20 dark:opacity-16 dark:group-has-[a:hover]/item:opacity-26 forced-colors:border forced-colors:border-[CanvasText] forced-colors:opacity-100"
                  style={{ width: `${(value / most) * 100}%`, color }}
                />
              ) : null}
            </div>
            <div className="col-start-1 row-start-1 min-w-0 px-2.5">
              {to ? (
                <a
                  href={to}
                  // The link reaches over the whole row, and so does its focus outline.
                  className="outline-none after:absolute after:inset-0 after:rounded-xs focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring focus-visible:after:outline-solid"
                >
                  {label}
                </a>
              ) : (
                label
              )}
            </div>{" "}
            <span className="text-end font-medium tabular-nums">{value === undefined ? "–" : valueFormatter(value)}</span>
          </li>
        )
      })}
    </ul>
  )
}

export { BarList }
export type { BarListProps }
