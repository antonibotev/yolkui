"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// Rows and columns of data on the native table elements, so a screen reader reads
// each cell with its column's heading. shadcn's parts and names, so pasted code
// works. Sorting, selection and paging are yours to add: the docs show each with a
// Button, a Checkbox and Pagination.
//
//   <Table>
//     <TableCaption>Invoices from this year</TableCaption>
//     <TableHeader>
//       <TableRow>
//         <TableHead>Invoice</TableHead>
//         <TableHead className="text-end">Amount</TableHead>
//       </TableRow>
//     </TableHeader>
//     <TableBody>
//       <TableRow>
//         <TableCell>INV-001</TableCell>
//         <TableCell className="text-end">$250.00</TableCell>
//       </TableRow>
//     </TableBody>
//   </Table>

/**
 * The table, in a box that scrolls sideways when the columns do not fit, so the
 * page never does. While it scrolls the box is a Tab stop a keyboard can scroll,
 * named by the table's caption or its `aria-label`.
 */
function Table({ className, ...props }: React.ComponentProps<"table">) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const [scrolls, setScrolls] = React.useState<{ name: string | undefined } | null>(null)
  const label = props["aria-label"]

  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const measure = () => {
      const wider = container.scrollWidth > container.clientWidth
      const name = label ?? container.querySelector("caption")?.textContent?.trim() ?? undefined
      setScrolls((current) => (wider ? (current?.name === name ? current : { name }) : null))
    }
    measure()
    // No ResizeObserver (an old browser, a test): the box is measured once.
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    const table = container.querySelector("table")
    if (table) observer.observe(table)
    return () => observer.disconnect()
  }, [label])

  return (
    <div
      ref={containerRef}
      data-slot="table-container"
      {...(scrolls ? { tabIndex: 0, role: "region", "aria-label": scrolls.name } : {})}
      className={cn(
        "relative w-full overflow-x-auto",
        // Inside the edge: the box clips an outline drawn outside it.
        "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
      )}
    >
      <table data-slot="table" className={cn("w-full caption-bottom font-sans text-body-sm text-foreground", className)} {...props} />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("[&_tr]:border-b", className)} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn("[&_tr:last-child]:border-0", className)} {...props} />
}

/** Totals under the rows: a faint fill and medium weight. */
function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return <tfoot data-slot="table-footer" className={cn("border-t bg-muted/50 font-medium [&>tr]:last:border-b-0", className)} {...props} />
}

/**
 * A row. It lights under the pointer; a chosen row stays lit: set `aria-selected`
 * (or shadcn's `data-state="selected"`) on it.
 */
function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-border hover:bg-muted/50 has-aria-expanded:bg-muted/50",
        "aria-selected:bg-muted data-[state=selected]:bg-muted",
        // Forced colors drops the fill, so a chosen row takes the system's selection colours.
        "forced-colors:aria-selected:bg-[Highlight] forced-colors:aria-selected:text-[HighlightText] forced-colors:aria-selected:forced-color-adjust-none",
        "forced-colors:data-[state=selected]:bg-[Highlight] forced-colors:data-[state=selected]:text-[HighlightText] forced-colors:data-[state=selected]:forced-color-adjust-none",
        className,
      )}
      {...props}
    />
  )
}

/** A column's heading: a `th`, 40 tall, muted and medium, on one line. */
function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-10 px-2 text-start align-middle text-label whitespace-nowrap text-muted-foreground",
        // A checkbox column hugs its box.
        "has-[[data-slot=checkbox]]:w-px has-[[data-slot=checkbox]]:pe-0",
        className,
      )}
      {...props}
    />
  )
}

/** A cell: 8 of padding, on one line. `whitespace-normal` lets a long text wrap. */
function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn("p-2 align-middle whitespace-nowrap has-[[data-slot=checkbox]]:w-px has-[[data-slot=checkbox]]:pe-0", className)}
      {...props}
    />
  )
}

/** Says what the table holds. Under the table, muted; a screen reader reads it as the table's name. */
function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return <caption data-slot="table-caption" className={cn("mt-4 text-body-sm text-muted-foreground", className)} {...props} />
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption }
